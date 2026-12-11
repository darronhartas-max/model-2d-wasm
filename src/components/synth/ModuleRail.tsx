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
      style={{
        background: `linear-gradient(180deg, ${bg} 0%, ${bg}EE 70%, ${bg}CC 100%)`,
      }}
      className={`flex flex-col rounded-2xl p-2.5 shadow-[inset_0_2px_1px_rgba(255,255,255,0.26),inset_0_-4px_8px_rgba(0,0,0,0.42),0_8px_18px_rgba(0,0,0,0.6)] ring-1 ring-black/75 ${className}`}
    >
      {/* Colour-coded rail header with white outline glyph + vertical divider */}
      <div className="mb-2 flex items-center justify-between border-b border-white/20 pb-1.5">
        <div className="flex items-center gap-2">
          <span className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">{icon}</span>
          <span className="h-4 w-[1.5px] bg-white/45 rounded-full" />
          <h2 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
            {title}
          </h2>
        </div>
        {badge && (
          <span className="rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white/95 ring-1 ring-white/15">
            {badge}
          </span>
        )}
      </div>

      {/* Module controls body */}
      <div className="flex flex-1 flex-col justify-between gap-2">{children}</div>
    </section>
  );
};
