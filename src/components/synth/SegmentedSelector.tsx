import React from 'react';
import { RAIL_COLORS, RailAccent } from './RotaryKnob';

export interface SelectorOption<T extends number> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  title?: string;
}

interface SegmentedSelectorProps<T extends number> {
  label: string;
  value: T;
  options: SelectorOption<T>[];
  accent?: RailAccent;
  onChange: (value: T) => void;
  learnInfo?: { title: string; description: string };
  learnMode?: boolean;
  onLearnHover?: (info: { title: string; description: string } | null) => void;
}

export function SegmentedSelector<T extends number>({
  label,
  value,
  options,
  accent = 'amber',
  onChange,
  learnInfo,
  learnMode = false,
  onLearnHover,
}: SegmentedSelectorProps<T>) {
  const activeColor = RAIL_COLORS[accent];

  return (
    <div
      className="flex flex-col items-center gap-1 select-none w-full"
      onMouseEnter={() => {
        if (learnMode && learnInfo && onLearnHover) onLearnHover(learnInfo);
      }}
      onMouseLeave={() => {
        if (learnMode && onLearnHover) onLearnHover(null);
      }}
    >
      <div
        className={`flex w-full items-center justify-center rounded-lg bg-[#121519]/90 p-0.5 shadow-[inset_0_2px_5px_rgba(0,0,0,0.85)] ring-1 ring-black/60 ${
          learnMode ? 'hover:ring-amber-300/80' : ''
        }`}
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              title={opt.title || opt.label}
              onClick={() => onChange(opt.value)}
              style={active ? { backgroundColor: activeColor } : undefined}
              className={`flex flex-1 items-center justify-center rounded-md px-1.5 py-1.5 font-mono text-[10px] font-bold transition-all cursor-pointer ${
                active
                  ? 'text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_4px_rgba(0,0,0,0.5)]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {opt.icon ?? opt.label}
            </button>
          );
        })}
      </div>
      {label && (
        <span className="text-[9px] font-bold uppercase tracking-[0.09em] text-white/95 drop-shadow-sm">
          {label}
        </span>
      )}
    </div>
  );
}
