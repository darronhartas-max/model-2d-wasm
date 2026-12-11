import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { synthEngine } from '../../audio/FaustSynthEngine';
import { LEARN_TOOLTIPS } from '../../data/learnTooltips';
import { DEFAULT_SYNTH_PARAMS } from '../../types/synth';
import { RotaryKnob } from './RotaryKnob';

interface SynthKeyboardProps {
  activeNotes: number[];
  pitchBend: number;
  modWheel: number;
  masterVol: number;
  onPitchBendChange: (val: number) => void;
  onModWheelChange: (val: number) => void;
  onMasterVolChange: (val: number) => void;
  learnMode?: boolean;
  onLearnHover?: (info: { title: string; description: string } | null) => void;
}

const KEY_TO_SEMITONE: Record<string, number> = {
  a: 0, // C
  w: 1, // C#
  s: 2, // D
  e: 3, // D#
  d: 4, // E
  f: 5, // F
  t: 6, // F#
  g: 7, // G
  y: 8, // G#
  h: 9, // A
  u: 10, // A#
  j: 11, // B
  k: 12, // C+1
  o: 13, // C#+1
  l: 14, // D+1
  p: 15, // D#+1
};

const SEMITONE_TO_KEYCAP: Record<number, string> = Object.fromEntries(
  Object.entries(KEY_TO_SEMITONE).map(([k, v]) => [v, k.toUpperCase()])
);

const IS_BLACK = [false, true, false, true, false, false, true, false, true, false, true, false];
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const SynthKeyboard: React.FC<SynthKeyboardProps> = ({
  activeNotes,
  pitchBend,
  modWheel,
  masterVol,
  onPitchBendChange,
  onModWheelChange,
  onMasterVolChange,
  learnMode,
  onLearnHover,
}) => {
  const [octaveShift, setOctaveShift] = useState(0); // 0 => C3 (48)
  const baseMidi = 48 + octaveShift * 12;
  const pointerNotesRef = useRef<Map<number, number>>(new Map());
  const keyboardRef = useRef<HTMLDivElement>(null);

  // Build 3.5 octaves (42 semitones: C to F)
  const keys = useMemo(() => {
    const list: { midi: number; isBlack: boolean; label: string; keycap?: string }[] = [];
    for (let i = 0; i < 42; i++) {
      const midi = baseMidi + i;
      const pc = ((midi % 12) + 12) % 12;
      const oct = Math.floor(midi / 12) - 1;
      list.push({
        midi,
        isBlack: IS_BLACK[pc],
        label: `${NOTE_NAMES[pc]}${oct}`,
        keycap: SEMITONE_TO_KEYCAP[i],
      });
    }
    return list;
  }, [baseMidi]);

  const whiteKeys = useMemo(() => keys.filter((k) => !k.isBlack), [keys]);

  // Computer QWERTY keyboard handling
  useEffect(() => {
    const downKeys = new Set<string>();

    const isInputFocused = () => {
      const tag = document.activeElement?.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isInputFocused()) return;
      const key = e.key.toLowerCase();

      if (key === 'z') {
        setOctaveShift((o) => Math.max(-2, o - 1));
        return;
      }
      if (key === 'x') {
        setOctaveShift((o) => Math.min(2, o + 1));
        return;
      }
      if (key === 'c') {
        synthEngine.setPitchBend(2);
        onPitchBendChange(2);
        return;
      }
      if (key === 'v') {
        synthEngine.setModWheel(1);
        onModWheelChange(1);
        return;
      }

      if (key in KEY_TO_SEMITONE) {
        downKeys.add(key);
        const midi = baseMidi + KEY_TO_SEMITONE[key];
        void synthEngine.noteOn(midi);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'c') {
        synthEngine.setPitchBend(0);
        onPitchBendChange(0);
        return;
      }
      if (key === 'v') {
        synthEngine.setModWheel(0);
        onModWheelChange(0);
        return;
      }
      if (key in KEY_TO_SEMITONE && downKeys.has(key)) {
        downKeys.delete(key);
        const midi = baseMidi + KEY_TO_SEMITONE[key];
        synthEngine.noteOff(midi);
      }
    };

    const onBlur = () => {
      pointerNotesRef.current.clear();
      downKeys.clear();
      synthEngine.panic();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [baseMidi, onPitchBendChange, onModWheelChange]);

  const findMidiAtPoint = useCallback((clientX: number, clientY: number): number | null => {
    const el = document.elementFromPoint(clientX, clientY);
    const keyEl = el?.closest('[data-midi]') as HTMLElement | null;
    if (!keyEl) return null;
    const midi = Number(keyEl.dataset.midi);
    return Number.isFinite(midi) ? midi : null;
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const midi = findMidiAtPoint(e.clientX, e.clientY);
    if (midi === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerNotesRef.current.set(e.pointerId, midi);
    void synthEngine.noteOn(midi);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerNotesRef.current.has(e.pointerId)) return;
    const nextMidi = findMidiAtPoint(e.clientX, e.clientY);
    const prevMidi = pointerNotesRef.current.get(e.pointerId);
    if (nextMidi !== prevMidi) {
      if (prevMidi !== undefined) {
        synthEngine.noteOff(prevMidi);
      }
      if (nextMidi !== null) {
        pointerNotesRef.current.set(e.pointerId, nextMidi);
        void synthEngine.noteOn(nextMidi);
      } else {
        pointerNotesRef.current.delete(e.pointerId);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const prevMidi = pointerNotesRef.current.get(e.pointerId);
    if (prevMidi !== undefined) {
      synthEngine.noteOff(prevMidi);
      pointerNotesRef.current.delete(e.pointerId);
    }
  };

  // Position black keys relative to white keys
  const whiteKeyCount = whiteKeys.length; // 18 white keys

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
      {/* Left Performance Wheels + Master Output: Compact horizontal bar on mobile, vertical cheek on desktop */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#191C20] px-2.5 py-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)] ring-1 ring-white/8 sm:w-52 sm:flex-col sm:justify-center sm:p-2.5">
        <div className="flex items-center gap-2.5">
          {/* Pitch Bend Wheel */}
          <div
            className="flex flex-col items-center gap-1"
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.pitchBend)}
            onMouseLeave={() => learnMode && onLearnHover?.(null)}
          >
            <div className="relative h-14 sm:h-24 w-8 rounded-lg bg-[#090B0E] p-1 shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)] ring-1 ring-white/15">
              {/* Ribbed 3D wheel track texture */}
              <div
                className="pointer-events-none absolute inset-1 rounded opacity-45"
                style={{
                  backgroundImage: 'repeating-linear-gradient(180deg, #2D323A 0px, #2D323A 2px, #121519 2px, #121519 5px)',
                }}
              />
              <input
                type="range"
                min={-2}
                max={2}
                step={0.05}
                value={pitchBend}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  synthEngine.setPitchBend(v);
                  onPitchBendChange(v);
                }}
                onPointerUp={() => {
                  synthEngine.setPitchBend(0);
                  onPitchBendChange(0);
                }}
                aria-label="Pitch Bend"
                className="absolute inset-0 h-full w-full cursor-ns-resize opacity-0"
                style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
              />
              <div
                style={{ top: `${((2 - pitchBend) / 4) * 76 + 6}%` }}
                className="pointer-events-none absolute left-1 right-1 h-3 -translate-y-1/2 rounded-sm bg-gradient-to-b from-[#64B5F6] to-[#1976D2] shadow-[0_2px_6px_rgba(25,118,210,0.85),inset_0_1px_0_rgba(255,255,255,0.5)]"
              />
            </div>
            <span className="font-mono text-[9px] font-semibold uppercase text-[#CBD2DC]">
              PITCH [C]
            </span>
          </div>

          {/* Mod Wheel */}
          <div
            className="flex flex-col items-center gap-1"
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.modWheel)}
            onMouseLeave={() => learnMode && onLearnHover?.(null)}
          >
            <div className="relative h-14 sm:h-24 w-8 rounded-lg bg-[#090B0E] p-1 shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)] ring-1 ring-white/15">
              {/* Ribbed 3D wheel track texture */}
              <div
                className="pointer-events-none absolute inset-1 rounded opacity-45"
                style={{
                  backgroundImage: 'repeating-linear-gradient(180deg, #2D323A 0px, #2D323A 2px, #121519 2px, #121519 5px)',
                }}
              />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={modWheel}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  synthEngine.setModWheel(v);
                  onModWheelChange(v);
                }}
                aria-label="Modulation Wheel"
                className="absolute inset-0 h-full w-full cursor-ns-resize opacity-0"
                style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
              />
              <div
                style={{ top: `${(1 - modWheel) * 76 + 10}%` }}
                className="pointer-events-none absolute left-1 right-1 h-3 -translate-y-1/2 rounded-sm bg-gradient-to-b from-[#FFD166] to-[#C6831E] shadow-[0_2px_6px_rgba(198,131,30,0.85),inset_0_1px_0_rgba(255,255,255,0.5)]"
              />
            </div>
            <span className="font-mono text-[9px] font-semibold uppercase text-[#CBD2DC]">
              MOD [V]
            </span>
          </div>

          {/* Master Output Volume */}
          <div className="pl-1 border-l border-white/10">
            <RotaryKnob
              label="Master"
              value={masterVol}
              defaultValue={DEFAULT_SYNTH_PARAMS.masterVol}
              min={0}
              max={1}
              accent="blue"
              size="sm"
              coloredCap
              formatValue={(v) => `${Math.round(v * 100)}%`}
              onChange={onMasterVolChange}
              learnInfo={LEARN_TOOLTIPS.masterVol}
              learnMode={learnMode}
              onLearnHover={onLearnHover}
            />
          </div>
        </div>

        {/* Octave Shift Z/X */}
        <div
          className={`flex flex-col items-center gap-1 rounded-lg p-1 ${
            learnMode ? 'ring-1 ring-amber-300/50 hover:ring-amber-300' : ''
          }`}
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.octaveShift)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
        >
          <div className="flex items-center gap-1 rounded bg-[#111316] p-0.5 ring-1 ring-white/10">
            <button
              type="button"
              onClick={() => setOctaveShift((o) => Math.max(-2, o - 1))}
              className="rounded px-2 py-0.5 font-mono text-[10px] font-bold text-[#A8B0BC] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              Z −
            </button>
            <span className="px-1.5 font-mono text-[10px] font-bold text-amber-400">
              C{3 + octaveShift}
            </span>
            <button
              type="button"
              onClick={() => setOctaveShift((o) => Math.min(2, o + 1))}
              className="rounded px-2 py-0.5 font-mono text-[10px] font-bold text-[#A8B0BC] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              + X
            </button>
          </div>
          <span className="font-mono text-[8px] uppercase tracking-wider text-[#B5BDC8]">
            OCTAVE SHIFT
          </span>
        </div>
      </div>

      {/* 3.5-Octave Interactive Piano Bed */}
      <div
        ref={keyboardRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        className="relative flex-1 h-36 sm:h-44 select-none touch-none rounded-xl bg-[#0B0D10] p-1.5 shadow-[inset_0_4px_10px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
      >
        <div className="relative flex h-full w-full gap-[2px]">
          {whiteKeys.map((wk) => {
            const isActive = activeNotes.includes(wk.midi);
            return (
              <div
                key={wk.midi}
                data-midi={wk.midi}
                aria-label={wk.label}
                className={`relative flex flex-1 flex-col items-center justify-end rounded-b-md pb-2 transition-all ${
                  isActive
                    ? 'bg-gradient-to-b from-[#D7E8F7] to-[#93C5FD] translate-y-[2px] shadow-[inset_0_3px_6px_rgba(25,118,210,0.5)]'
                    : 'bg-gradient-to-b from-[#FAF7F0] via-[#EDE8DC] to-[#D4CCC0] shadow-[inset_0_1px_0_#FFFFFF,inset_0_-6px_0_#BEB5A6,0_4px_8px_rgba(0,0,0,0.65)] hover:from-[#FFFFFF]'
                }`}
              />
            );
          })}

          {/* Overlay Black Keys */}
          {keys.map((k) => {
            if (!k.isBlack) return null;
            // Count how many white keys precede this black key
            const precedingWhites = keys.filter((x) => x.midi < k.midi && !x.isBlack).length;
            const leftPct = (precedingWhites / whiteKeyCount) * 100;
            const widthPct = (1 / whiteKeyCount) * 64;
            const isActive = activeNotes.includes(k.midi);

            return (
              <div
                key={k.midi}
                data-midi={k.midi}
                aria-label={k.label}
                style={{
                  left: `calc(${leftPct}% - ${widthPct / 2}%)`,
                  width: `${widthPct}%`,
                }}
                className={`absolute top-0 z-10 flex h-[62%] flex-col items-center justify-end rounded-b-md pb-2 transition-all ${
                  isActive
                    ? 'bg-gradient-to-b from-[#1976D2] to-[#0D47A1] translate-y-[2px] shadow-[0_0_12px_rgba(25,118,210,0.8)]'
                    : 'bg-gradient-to-b from-[#3A3F47] via-[#20242A] to-[#0E1013] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-7px_0_rgba(0,0,0,0.75),3px_5px_9px_rgba(0,0,0,0.85)] ring-1 ring-black'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
