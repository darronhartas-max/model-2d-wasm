import React from 'react';
import { RAIL_COLORS, RailAccent } from './RotaryKnob';

interface RockerSwitchProps {
  label: string;
  checked: boolean;
  onLabel?: string;
  offLabel?: string;
  accent?: RailAccent;
  onChange: (checked: boolean) => void;
  learnInfo?: { title: string; description: string };
  learnMode?: boolean;
  onLearnHover?: (info: { title: string; description: string } | null) => void;
}

export const RockerSwitch: React.FC<RockerSwitchProps> = ({
  label,
  checked,
  onLabel = 'ON',
  offLabel = 'OFF',
  accent = 'amber',
  onChange,
  learnInfo,
  learnMode = false,
  onLearnHover,
}) => {
  return (
    <div
      className="flex flex-col items-center gap-1 select-none"
      onMouseEnter={() => {
        if (learnMode && learnInfo && onLearnHover) onLearnHover(learnInfo);
      }}
      onMouseLeave={() => {
        if (learnMode && onLearnHover) onLearnHover(null);
      }}
    >
      {/* Vintage Amber/Cream LED */}
      <span
        className={`h-1.5 w-1.5 rounded-full transition-all ${
          checked
            ? 'bg-amber-400 shadow-[0_0_6px_2px_rgba(251,191,36,0.75)]'
            : 'bg-[#2C3138] shadow-inner'
        }`}
      />
      <button
        type="button"
        onClick={() => onChange(!checked)}
        style={checked ? { borderColor: RAIL_COLORS[accent] } : undefined}
        className={`relative flex h-6 w-14 items-center justify-between rounded bg-[#14171A] px-1.5 font-mono text-[9px] font-bold uppercase tracking-wider shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)] ring-1 ring-white/10 transition-colors cursor-pointer ${
          learnMode ? 'hover:ring-amber-400/70' : ''
        }`}
      >
        <span className={checked ? 'text-[#8E96A3]' : 'text-[#F3F4F6]'}>{offLabel}</span>
        <span className={checked ? 'text-amber-300' : 'text-[#8E96A3]'}>{onLabel}</span>
      </button>
      <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-white/95 drop-shadow-sm">
        {label}
      </span>
    </div>
  );
};
