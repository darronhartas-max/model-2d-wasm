import { RAIL_COLORS, RailAccent } from './RotaryKnob';

export interface SelectorOption<T extends number> {
  value: T;
  label: string;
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
        className={`flex w-full items-center justify-center rounded-md bg-[#14171A] p-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)] ring-1 ring-white/10 ${
          learnMode ? 'hover:ring-amber-400/70' : ''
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
              className={`flex-1 rounded px-1.5 py-1 font-mono text-[10px] font-semibold transition-all cursor-pointer ${
                active
                  ? 'text-white shadow-[0_1px_3px_rgba(0,0,0,0.5)]'
                  : 'text-[#848D9A] hover:text-[#D5DBE3]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-[#9AA2AE]">
        {label}
      </span>
    </div>
  );
}
