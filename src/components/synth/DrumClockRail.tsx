import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Drum, ListMusic, Play, Square } from 'lucide-react';
import { DrumPattern, EDM_DRUM_PATTERNS, drumMachine } from '../../audio/DrumMachineEngine';
import { LEARN_TOOLTIPS, LearnTooltipInfo } from '../../data/learnTooltips';

interface DrumClockRailProps {
  bpm: number;
  onBpmChange: (bpm: number) => void;
  showSequencer: boolean;
  onToggleShowSequencer: () => void;
  learnMode?: boolean;
  onLearnHover?: (info: LearnTooltipInfo | null) => void;
}

export const DrumClockRail: React.FC<DrumClockRailProps> = ({
  bpm,
  onBpmChange,
  showSequencer,
  onToggleShowSequencer,
  learnMode,
  onLearnHover,
}) => {
  const [drumsOn, setDrumsOn] = useState(false);
  const [seqOn, setSeqOn] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPatternId, setSelectedPatternId] = useState(EDM_DRUM_PATTERNS[0].id);
  const [drumVol, setDrumVol] = useState(0.80);
  const [swing, setSwing] = useState(62);
  const [swingOn, setSwingOn] = useState(false);
  const [pump, setPump] = useState(65);
  const [pumpOn, setPumpOn] = useState(false);

  useEffect(() => {
    const unsub = drumMachine.onStep((step, dOn, sOn) => {
      setCurrentStep(step);
      setDrumsOn(dOn);
      setSeqOn(sOn);
    });
    return unsub;
  }, []);

  const handleToggleDrums = async () => {
    drumMachine.setBpm(bpm);
    await drumMachine.setDrumsEnabled(!drumMachine.getDrumsEnabled());
  };

  const handleToggleSeq = async () => {
    drumMachine.setBpm(bpm);
    const next = !drumMachine.getSeqEnabled();
    await drumMachine.setSeqEnabled(next);
    if (next && !showSequencer) {
      onToggleShowSequencer();
    }
  };

  const handlePatternChange = (id: string) => {
    setSelectedPatternId(id);
    const found: DrumPattern | undefined = EDM_DRUM_PATTERNS.find((p) => p.id === id);
    if (found) {
      drumMachine.setPattern(found);
    }
  };

  const handleBpmInput = (next: number) => {
    const clamped = Math.max(80, Math.min(180, Math.round(next)));
    drumMachine.setBpm(clamped);
    onBpmChange(clamped);
  };

  const currentBeat = Math.floor(currentStep / 4); // 0..3
  const isClockRunning = drumsOn || seqOn;

  return (
    <section
      style={{
        background: 'linear-gradient(180deg, #3A2A4D 0%, #2C203B 75%, #231930 100%)',
      }}
      className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-1.5 shadow-[inset_0_2px_1px_rgba(255,255,255,0.18),inset_0_-3px_6px_rgba(0,0,0,0.45),0_6px_14px_rgba(0,0,0,0.5)] ring-1 ring-black/75"
    >
      {/* Left Label + White Outline Icon + Vertical Divider + Beat LEDs */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2">
          <Drum className="h-4 w-4 text-white drop-shadow" />
          <span className="h-4 w-[1.5px] rounded-full bg-white/40" />
          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white">
            Groove Clock
          </span>
        </div>

        {/* 4-Beat Pulse LEDs */}
        <div className="flex items-center gap-1.5 rounded-md bg-black/35 px-2 py-1 ring-1 ring-white/10">
          {[0, 1, 2, 3].map((beat) => {
            const lit = isClockRunning && currentBeat === beat;
            const isDownbeat = beat === 0;
            return (
              <span
                key={beat}
                className={`h-2 w-2 rounded-full transition-all ${
                  lit
                    ? isDownbeat
                      ? 'bg-rose-400 shadow-[0_0_8px_2px_rgba(251,113,133,0.9)]'
                      : 'bg-amber-300 shadow-[0_0_7px_2px_rgba(252,211,77,0.8)]'
                    : 'bg-white/15'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Center Controls: Drums + Pattern Dropdown + Master BPM */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleToggleDrums()}
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.grooveDrums)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            drumsOn
              ? 'bg-rose-600 text-white shadow-[0_0_12px_rgba(225,29,72,0.55)] ring-1 ring-rose-300/60'
              : 'bg-[#53356E]/90 text-purple-100 ring-1 ring-purple-300/35 hover:bg-[#654185] hover:text-white'
          }`}
        >
          {drumsOn ? (
            <>
              <Square className="h-3 w-3 fill-current" /> Drums
            </>
          ) : (
            <>
              <Play className="h-3 w-3 fill-current" /> Drums
            </>
          )}
        </button>

        {/* Rhythm Dropdown */}
        <select
          value={selectedPatternId}
          onChange={(e) => {
            handlePatternChange(e.target.value);
            e.currentTarget.blur();
          }}
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.grooveDrums)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          aria-label="Drum Pattern"
          className="rounded-lg bg-[#15181D] px-2.5 py-1.5 font-mono text-xs font-semibold text-[#F3E9D2] ring-1 ring-white/15 focus:outline-none cursor-pointer"
        >
          {EDM_DRUM_PATTERNS.map((p) => (
            <option key={p.id} value={p.id} className="bg-[#1B1F24] text-white">
              {p.name}
            </option>
          ))}
        </select>

        {/* Master BPM Stepper */}
        <div
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.grooveBpm)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          className="flex items-center gap-1.5 rounded-lg bg-[#15181D] px-2 py-1 ring-1 ring-white/15"
        >
          <button
            type="button"
            onClick={() => handleBpmInput(bpm - 1)}
            className="rounded px-1.5 py-0.5 font-mono text-xs font-bold text-[#9AA2AE] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            −
          </button>
          <span className="w-16 text-center font-mono text-xs font-bold text-amber-300">
            {bpm} BPM
          </span>
          <button
            type="button"
            onClick={() => handleBpmInput(bpm + 1)}
            className="rounded px-1.5 py-0.5 font-mono text-xs font-bold text-[#9AA2AE] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            +
          </button>
        </div>

        {/* Compact Linear Shuffle / Swing Toggle + Slider (50% Straight -> 72% Full UKG) */}
        <div
          title="Toggle Shuffle / Swing ON/OFF (50% Straight → 66% Triplet → 72% Full UKG)"
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.grooveSwing)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          className="flex items-center gap-1.5 rounded-lg bg-[#15181D] px-2 py-1 ring-1 ring-white/15"
        >
          <button
            type="button"
            onClick={() => {
              const next = !swingOn;
              setSwingOn(next);
              drumMachine.setSwingEnabled(next);
            }}
            aria-pressed={swingOn}
            className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              swingOn
                ? 'bg-[#1976D2] text-white shadow-[0_0_8px_rgba(25,118,210,0.6)]'
                : 'bg-[#222730] text-[#8E96A3] hover:text-white'
            }`}
          >
            SWG
          </button>
          <input
            type="range"
            min={50}
            max={72}
            step={1}
            value={swing}
            onChange={(e) => {
              const rounded = Math.round(Number(e.target.value));
              setSwing(rounded);
              drumMachine.setSwing(rounded);
              if (!swingOn && rounded > 50) {
                setSwingOn(true);
                drumMachine.setSwingEnabled(true);
              }
            }}
            aria-label="Shuffle Swing"
            className={`w-16 cursor-pointer ${swingOn ? 'accent-[#38BDF8]' : 'accent-[#64748B] opacity-70'}`}
          />
          <span
            className={`w-11 text-right font-mono text-[10px] font-bold ${
              swingOn ? 'text-sky-300' : 'text-[#6E7785]'
            }`}
          >
            {!swingOn ? 'OFF' : swing >= 68 ? `${swing}% UKG` : `${swing}%`}
          </span>
        </div>

        {/* Compact Beat-Synced Sidechain Pump Toggle + Slider */}
        <div
          title="Toggle Beat-Synced Sidechain Pump ON/OFF (ducks synths on kick/beat)"
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.groovePump)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          className="flex items-center gap-1.5 rounded-lg bg-[#15181D] px-2 py-1 ring-1 ring-white/15"
        >
          <button
            type="button"
            onClick={() => {
              const next = !pumpOn;
              setPumpOn(next);
              drumMachine.setSidechainEnabled(next);
            }}
            aria-pressed={pumpOn}
            className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              pumpOn
                ? 'bg-rose-600 text-white shadow-[0_0_8px_rgba(225,29,72,0.55)]'
                : 'bg-[#222730] text-[#8E96A3] hover:text-white'
            }`}
          >
            PUMP
          </button>
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={pump}
            onChange={(e) => {
              const rounded = Math.round(Number(e.target.value));
              setPump(rounded);
              drumMachine.setSidechainAmount(rounded / 100);
              if (!pumpOn) {
                setPumpOn(true);
                drumMachine.setSidechainEnabled(true);
              }
            }}
            aria-label="Sidechain Pump Depth"
            className={`w-14 cursor-pointer ${pumpOn ? 'accent-rose-400' : 'accent-[#64748B] opacity-70'}`}
          />
          <span
            className={`w-8 text-right font-mono text-[10px] font-bold ${
              pumpOn ? 'text-rose-300' : 'text-[#6E7785]'
            }`}
          >
            {!pumpOn ? 'OFF' : `${pump}%`}
          </span>
        </div>
      </div>

      {/* Right Controls: Drum Level + Seq + Expand/Collapse Step Grid */}
      <div className="flex items-center gap-2">
        <div
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.grooveDrums)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          className="flex items-center gap-1.5 rounded-lg bg-[#15181D] px-2.5 py-1 ring-1 ring-white/15"
        >
          <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-white/75">
            LVL
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={drumVol}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDrumVol(v);
              drumMachine.setVolume(v);
            }}
            aria-label="Drum Volume"
            className="w-16 accent-purple-400 cursor-pointer"
          />
        </div>

        {/* Sequencer Play/Stop */}
        <button
          type="button"
          onClick={() => void handleToggleSeq()}
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.grooveSeq)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            seqOn
              ? 'bg-[#1976D2] text-white shadow-[0_0_12px_rgba(25,118,210,0.65)] ring-1 ring-[#64B5F6]/70'
              : 'bg-[#174B63]/80 text-sky-100 ring-1 ring-[#38BDF8]/35 hover:bg-[#1B6B85] hover:text-white'
          }`}
        >
          {seqOn ? (
            <>
              <Square className="h-3 w-3 fill-current" /> Seq
            </>
          ) : (
            <>
              <Play className="h-3 w-3 fill-current" /> Seq
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleShowSequencer}
          onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.grooveSeq)}
          onMouseLeave={() => learnMode && onLearnHover?.(null)}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
            showSequencer
              ? 'bg-[#174B63] text-white ring-1 ring-sky-400/40'
              : 'bg-[#15181D] text-[#C5CCD6] ring-1 ring-white/15 hover:text-white'
          }`}
        >
          <ListMusic className="h-3.5 w-3.5" />
          <span>Steps</span>
          {showSequencer ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>
    </section>
  );
};
