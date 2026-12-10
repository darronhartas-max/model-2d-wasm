import React, { useEffect, useState } from 'react';
import { Drum, Play, Square, Zap } from 'lucide-react';
import { DrumPattern, EDM_DRUM_PATTERNS, drumMachine } from '../../audio/DrumMachineEngine';

interface DrumClockRailProps {
  bpm: number;
  onBpmChange: (bpm: number) => void;
  syncRiffToClock: boolean;
  onToggleSyncRiff: (sync: boolean) => void;
  onDrumsStarted?: () => void;
}

export const DrumClockRail: React.FC<DrumClockRailProps> = ({
  bpm,
  onBpmChange,
  syncRiffToClock,
  onToggleSyncRiff,
  onDrumsStarted,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPatternId, setSelectedPatternId] = useState(EDM_DRUM_PATTERNS[0].id);
  const [drumVol, setDrumVol] = useState(0.72);

  useEffect(() => {
    const unsub = drumMachine.onStep((step, running) => {
      setCurrentStep(step);
      setIsRunning(running);
    });
    return unsub;
  }, []);

  const handleTogglePlay = async () => {
    if (drumMachine.getIsRunning()) {
      drumMachine.stop();
    } else {
      drumMachine.setBpm(bpm);
      await drumMachine.start();
      onDrumsStarted?.();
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

  return (
    <section
      style={{
        background: 'linear-gradient(180deg, #3A2A4D 0%, #2C203B 75%, #231930 100%)',
      }}
      className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl px-3 py-2 shadow-[inset_0_2px_1px_rgba(255,255,255,0.18),inset_0_-3px_6px_rgba(0,0,0,0.45),0_6px_14px_rgba(0,0,0,0.5)] ring-1 ring-black/75"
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
            const lit = isRunning && currentBeat === beat;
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

      {/* Center Controls: Drum Play/Stop + Pattern Dropdown + Master BPM */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleTogglePlay()}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            isRunning
              ? 'bg-rose-600 text-white shadow-[0_0_12px_rgba(225,29,72,0.55)]'
              : 'bg-[#15181D] text-white ring-1 ring-white/20 hover:bg-black/60'
          }`}
        >
          {isRunning ? (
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
          aria-label="Drum Pattern"
          className="rounded-lg bg-[#15181D] px-2.5 py-1.5 font-mono text-xs font-semibold text-[#F3E9D2] ring-1 ring-white/15 focus:outline-none cursor-pointer"
        >
          {EDM_DRUM_PATTERNS.map((p) => (
            <option key={p.id} value={p.id} className="bg-[#1B1F24] text-white">
              {p.name}
            </option>
          ))}
        </select>

        {/* Master BPM Stepper + Slider */}
        <div className="flex items-center gap-1.5 rounded-lg bg-[#15181D] px-2 py-1 ring-1 ring-white/15">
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
      </div>

      {/* Right Controls: Drum Level + Sync Riff to Clock */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5 rounded-lg bg-[#15181D] px-2.5 py-1 ring-1 ring-white/15">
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

        <button
          type="button"
          title="Lock Play Riff tempo to Master BPM clock"
          aria-pressed={syncRiffToClock}
          onClick={() => onToggleSyncRiff(!syncRiffToClock)}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
            syncRiffToClock
              ? 'bg-amber-400 text-[#111316] shadow-[0_0_10px_rgba(251,191,36,0.45)]'
              : 'bg-[#15181D] text-[#8E96A3] ring-1 ring-white/15 hover:text-white'
          }`}
        >
          <Zap className="h-3 w-3" />
          <span>Sync Riff</span>
        </button>
      </div>
    </section>
  );
};
