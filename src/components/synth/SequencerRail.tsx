import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Dices, ListMusic, Save, Trash2 } from 'lucide-react';
import { SeqStep } from '../../audio/DrumMachineEngine';
import {
  FACTORY_SEQUENCES,
  SequencerPreset,
  loadUserSequences,
  saveUserSequence,
} from '../../data/sequencerPresets';
import { LEARN_TOOLTIPS, LearnTooltipInfo } from '../../data/learnTooltips';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function formatMidi(midi: number): string {
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[pc]}${oct}`;
}

const MINOR_SCALE_OFFSETS = [0, 3, 5, 7, 10, 12, 15, 19];

interface SequencerRailProps {
  steps: SeqStep[];
  currentStep: number;
  isPlaying: boolean;
  selectedStepIdx: number | null;
  onSelectStep: (idx: number | null) => void;
  onChangeSteps: (next: SeqStep[]) => void;
  learnMode?: boolean;
  onLearnHover?: (info: LearnTooltipInfo | null) => void;
}

export const SequencerRail: React.FC<SequencerRailProps> = ({
  steps,
  currentStep,
  isPlaying,
  selectedStepIdx,
  onSelectStep,
  onChangeSteps,
  learnMode,
  onLearnHover,
}) => {
  const [userSequences, setUserSequences] = useState<SequencerPreset[]>(() =>
    loadUserSequences()
  );
  const [selectedSeqId, setSelectedSeqId] = useState<string>(FACTORY_SEQUENCES[0].id);
  const [harmonicShift, setHarmonicShift] = useState<number>(0);

  const handleHarmonicShift = (targetShift: number) => {
    const delta = targetShift - harmonicShift;
    if (delta === 0) return;
    setHarmonicShift(targetShift);
    onChangeSteps(
      steps.map((s) => ({
        ...s,
        note: Math.max(24, Math.min(84, s.note + delta)),
      }))
    );
  };

  const handleSelectSequence = (id: string) => {
    setSelectedSeqId(id);
    setHarmonicShift(0);
    const all = [...FACTORY_SEQUENCES, ...userSequences];
    const found = all.find((item) => item.id === id);
    if (found) {
      onChangeSteps(found.steps.map((step) => ({ ...step })));
    }
  };

  const handleSaveSequence = () => {
    const name = window.prompt('Save 16-step sequence as:', 'My EDM Riff');
    if (!name || !name.trim()) return;
    const updated = saveUserSequence(name, steps);
    setUserSequences(updated);
    const created = updated[updated.length - 1];
    if (created) {
      setSelectedSeqId(created.id);
    }
  };

  const updateStep = (idx: number, patch: Partial<SeqStep>) => {
    const next = steps.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    onChangeSteps(next);
  };

  const handleRandomize = () => {
    const base = 48; // C3
    const next: SeqStep[] = Array.from({ length: 16 }, (_, i) => {
      const isDownbeat = i % 4 === 0;
      const active = isDownbeat ? true : Math.random() > 0.34;
      const offset =
        MINOR_SCALE_OFFSETS[Math.floor(Math.random() * MINOR_SCALE_OFFSETS.length)];
      return {
        active,
        note: base + offset,
        accent: active && (isDownbeat || Math.random() > 0.72),
        slide: active && !isDownbeat && Math.random() > 0.75,
      };
    });
    onChangeSteps(next);
  };

  const handleClear = () => {
    onChangeSteps(steps.map((s) => ({ ...s, active: false, accent: false, slide: false })));
  };

  const handleTranspose = (semitones: number) => {
    onChangeSteps(
      steps.map((s) => ({
        ...s,
        note: Math.max(24, Math.min(84, s.note + semitones)),
      }))
    );
  };

  return (
    <section
      style={{
        background: 'linear-gradient(180deg, #174B63 0%, #133C50 75%, #0E2F3F 100%)',
      }}
      className="mt-2 rounded-2xl p-2 shadow-[inset_0_2px_1px_rgba(255,255,255,0.2),inset_0_-4px_8px_rgba(0,0,0,0.45),0_8px_18px_rgba(0,0,0,0.55)] ring-1 ring-black/75"
    >
      {/* Header Toolbar */}
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-1.5">
        <div className="flex items-center gap-2">
          <ListMusic className="h-4 w-4 text-white" />
          <span className="h-4 w-[1.5px] rounded-full bg-white/40" />
          <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white">
            16-Step Sequencer
          </h3>
          {selectedStepIdx !== null && (
            <span className="rounded bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200 ring-1 ring-amber-300/40">
              Step {selectedStepIdx + 1}: Play any key to set pitch
            </span>
          )}
        </div>

        <div
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqPatterns)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          className="flex flex-wrap items-center gap-1.5"
        >
          {/* Preset & Saved Sequences Dropdown */}
          <select
            value={selectedSeqId}
            onChange={(e) => {
              handleSelectSequence(e.target.value);
              e.currentTarget.blur();
            }}
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqPreset)}
            aria-label="Select 16-Step Sequence"
            className="rounded-lg bg-[#0E1115] px-2 py-1 font-mono text-[10px] font-semibold text-[#F3E9D2] ring-1 ring-white/15 focus:outline-none cursor-pointer"
          >
            <optgroup label="Factory Grooves" className="bg-[#1B1F24] text-amber-300">
              {FACTORY_SEQUENCES.map((seq) => (
                <option key={seq.id} value={seq.id} className="bg-[#1B1F24] text-white">
                  {seq.name}
                </option>
              ))}
            </optgroup>
            {userSequences.length > 0 && (
              <optgroup label="Saved Sequences" className="bg-[#1B1F24] text-sky-300">
                {userSequences.map((seq) => (
                  <option key={seq.id} value={seq.id} className="bg-[#1B1F24] text-white">
                    ★ {seq.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          <button
            type="button"
            onClick={handleSaveSequence}
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqSave)}
            title="Save current 16-step sequence"
            className="flex items-center gap-1 rounded-lg bg-[#121519] px-2 py-1 font-mono text-[10px] font-bold uppercase text-sky-300 ring-1 ring-white/15 hover:bg-sky-500/20 cursor-pointer"
          >
            <Save className="h-3 w-3" /> Save
          </button>

          <button
            type="button"
            onClick={() => handleTranspose(-12)}
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqOctave)}
            title="Transpose -1 Octave"
            className="flex items-center gap-0.5 rounded-lg bg-[#121519] px-2 py-1 font-mono text-[10px] font-bold text-[#C5CCD6] ring-1 ring-white/15 hover:text-white cursor-pointer"
          >
            <ArrowDown className="h-3 w-3" /> Oct
          </button>
          <button
            type="button"
            onClick={() => handleTranspose(12)}
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqOctave)}
            title="Transpose +1 Octave"
            className="flex items-center gap-0.5 rounded-lg bg-[#121519] px-2 py-1 font-mono text-[10px] font-bold text-[#C5CCD6] ring-1 ring-white/15 hover:text-white cursor-pointer"
          >
            <ArrowUp className="h-3 w-3" /> Oct
          </button>

          {/* Live EDM Key/Interval Shift: Root (I), 4th (IV), 5th (V), Minor 6th (VI) */}
          <div
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqHarmonic)}
            className="flex items-center rounded-lg bg-[#0E1115] p-0.5 ring-1 ring-white/15"
          >
            {[
              { shift: 0, label: 'I', title: 'Root Key (0 st)' },
              { shift: 5, label: 'IV', title: '4th (+5 st)' },
              { shift: 7, label: 'V', title: '5th (+7 st)' },
              { shift: 8, label: 'VI', title: 'Minor 6th (+8 st - EDM turnaround)' },
            ].map((item) => {
              const active = harmonicShift === item.shift;
              return (
                <button
                  key={item.label}
                  type="button"
                  title={item.title}
                  onClick={() => handleHarmonicShift(item.shift)}
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#2596BE] text-white shadow'
                      : 'text-[#8E96A3] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleRandomize}
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqRand)}
            title="Generate C-minor EDM/Acid sequence"
            className="flex items-center gap-1 rounded-lg bg-[#2596BE] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] hover:bg-[#2DAAD6] cursor-pointer"
          >
            <Dices className="h-3 w-3" /> Rand
          </button>
          <button
            type="button"
            onClick={handleClear}
            onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqClear)}
            title="Clear all steps"
            className="flex items-center gap-1 rounded-lg bg-[#121519] px-2 py-1 font-mono text-[10px] font-bold uppercase text-rose-300 ring-1 ring-white/15 hover:bg-rose-500/20 cursor-pointer"
          >
            <Trash2 className="h-3 w-3" /> Clear
          </button>
        </div>
      </div>

      {/* 16-Step Grid (8 columns on mobile, 16 columns on desktop) */}
      <div
        onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqSteps)}
        onMouseLeave={() => learnMode && onLearnHover?.(null)}
        className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-16 gap-1.5"
      >
        {steps.map((step, idx) => {
          const isPlayhead = isPlaying && currentStep === idx;
          const isSelected = selectedStepIdx === idx;
          const isBeatStart = idx % 4 === 0;

          return (
            <div
              key={idx}
              className={`flex flex-col items-center gap-1 rounded-lg p-1.5 transition-all ${
                isSelected
                  ? 'bg-black/55 ring-2 ring-amber-400'
                  : isBeatStart
                  ? 'bg-black/35 ring-1 ring-white/15'
                  : 'bg-black/25 ring-1 ring-white/8'
              }`}
            >
              {/* Step Number + Playhead LED */}
              <div className="flex w-full items-center justify-between px-0.5">
                <span className="font-mono text-[9px] font-bold text-white/60">{idx + 1}</span>
                <span
                  className={`h-2 w-2 rounded-full transition-all ${
                    isPlayhead
                      ? 'bg-sky-400 shadow-[0_0_8px_2px_rgba(56,189,248,0.95)]'
                      : 'bg-white/10'
                  }`}
                />
              </div>

              {/* Note Pitch Selector (click to arm MIDI/keyboard entry, +/- to nudge) */}
              <div
                onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqNote)}
                className="flex w-full items-center justify-between rounded bg-[#0E1115] px-0.5 py-0.5 ring-1 ring-white/10"
              >
                <button
                  type="button"
                  onClick={() => updateStep(idx, { note: Math.max(24, step.note - 1) })}
                  className="px-0.5 font-mono text-[10px] text-white/50 hover:text-white cursor-pointer"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStep(isSelected ? null : idx)}
                  title="Click to set pitch from keyboard or MIDI"
                  className={`font-mono text-[10px] font-bold cursor-pointer ${
                    isSelected ? 'text-amber-300' : step.active ? 'text-white' : 'text-white/40'
                  }`}
                >
                  {formatMidi(step.note)}
                </button>
                <button
                  type="button"
                  onClick={() => updateStep(idx, { note: Math.min(84, step.note + 1) })}
                  className="px-0.5 font-mono text-[10px] text-white/50 hover:text-white cursor-pointer"
                >
                  +
                </button>
              </div>

              {/* Gate ON/OFF Pad */}
              <button
                type="button"
                onClick={() => updateStep(idx, { active: !step.active })}
                onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqGate)}
                className={`h-5 w-full rounded font-mono text-[9px] font-extrabold uppercase transition-all cursor-pointer ${
                  step.active
                    ? isPlayhead
                      ? 'bg-sky-400 text-[#0B0D10] shadow-[0_0_10px_rgba(56,189,248,0.8)]'
                      : 'bg-[#2596BE] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
                    : 'bg-[#121519] text-white/30 ring-1 ring-white/10 hover:text-white/60'
                }`}
              >
                {step.active ? 'ON' : '-'}
              </button>

              {/* ACC & SLD Mini Toggles */}
              <div className="grid w-full grid-cols-2 gap-1">
                <button
                  type="button"
                  title="303 Accent"
                  onClick={() => updateStep(idx, { accent: !step.accent })}
                  onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqAccent)}
                  className={`rounded py-0.5 font-mono text-[8px] font-bold uppercase cursor-pointer ${
                    step.accent
                      ? 'bg-amber-400 text-[#111316]'
                      : 'bg-[#121519] text-white/35 hover:text-white/70'
                  }`}
                >
                  ACC
                </button>
                <button
                  type="button"
                  title="Legato Slide"
                  onClick={() => updateStep(idx, { slide: !step.slide })}
                  onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.seqSlide)}
                  className={`rounded py-0.5 font-mono text-[8px] font-bold uppercase cursor-pointer ${
                    step.slide
                      ? 'bg-sky-400 text-[#111316]'
                      : 'bg-[#121519] text-white/35 hover:text-white/70'
                  }`}
                >
                  SLD
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
