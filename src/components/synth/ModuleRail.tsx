import React from 'react';
import { RAIL_COLORS, RailAccent } from './RotaryKnob';

interface ModuleRailProps {
  title: string;
  accent: RailAccent;
  icon: React.ReactNode;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}

export const ModuleRail: React.FC<ModuleRailProps> = ({
  title,
  accent,
  icon,
  badge,
  children,
  className = '',
}) => {
  const bg = RAIL_COLORS[accent];

  return (
    <section
      className={`flex flex-col rounded-xl bg-[#22262B]/90 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_4px_12px_rgba(0,0,0,0.4)] ring-1 ring-black/60 ${className}`}
    >
      {/* Colour-coded horizontal hardware rail */}
      <div
        style={{ backgroundColor: bg }}
        className="mb-3 flex items-center justify-between rounded-md px-2.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_4px_rgba(0,0,0,0.45)]"
      >
        <div className="flex items-center gap-1.5">
          <span className="text-white/95">{icon}</span>
          <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-white drop-shadow-sm">
            {title}
          </h2>
        </div>
        {badge && (
          <span className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-white/90">
            {badge}
          </span>
        )}
      </div>

      {/* Module controls body */}
      <div className="flex flex-1 flex-col justify-between gap-2.5">{children}</div>
    </section>
  );
};
