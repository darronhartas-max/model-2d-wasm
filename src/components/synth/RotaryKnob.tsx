import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

export type RailAccent = 'teal' | 'olive' | 'crimson' | 'amber' | 'blue';

export const RAIL_COLORS: Record<RailAccent, string> = {
  teal: '#15607A',
  olive: '#4E7A27',
  crimson: '#9E2A55',
  amber: '#C6831E',
  blue: '#1976D2',
};

const POINTER_BRIGHT_COLORS: Record<RailAccent, string> = {
  teal: '#38BDF8',
  olive: '#84CC16',
  crimson: '#F43F5E',
  amber: '#F59E0B',
  blue: '#60A5FA',
};

export interface RotaryKnobProps {
  label: string;
  value: number;
  defaultValue: number;
  min: number;
  max: number;
  step?: number;
  scale?: 'linear' | 'log';
  bipolar?: boolean;
  accent?: RailAccent;
  size?: 'sm' | 'md' | 'lg';
  formatValue?: (val: number) => string;
  onChange: (val: number) => void;
  learnInfo?: { title: string; description: string };
  learnMode?: boolean;
  onLearnHover?: (info: { title: string; description: string } | null) => void;
}

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;

export const RotaryKnob: React.FC<RotaryKnobProps> = ({
  label,
  value,
  defaultValue,
  min,
  max,
  step,
  scale = 'linear',
  bipolar = false,
  accent = 'amber',
  size = 'md',
  formatValue,
  onChange,
  learnInfo,
  learnMode = false,
  onLearnHover,
}) => {
  const uid = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const dragStartRef = useRef<{ y: number; norm: number }>({ y: 0, norm: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const pxSize = size === 'lg' ? 62 : size === 'sm' ? 44 : 52;
  const wellSize = pxSize + 14;

  const valueToNorm = useCallback(
    (v: number): number => {
      const clamped = Math.max(min, Math.min(max, v));
      if (scale === 'log' && min > 0) {
        return Math.log(clamped / min) / Math.log(max / min);
      }
      return (clamped - min) / (max - min);
    },
    [min, max, scale]
  );

  const normToValue = useCallback(
    (n: number): number => {
      const clampedNorm = Math.max(0, Math.min(1, n));
      let raw: number;
      if (scale === 'log' && min > 0) {
        raw = min * Math.pow(max / min, clampedNorm);
      } else {
        raw = min + clampedNorm * (max - min);
      }
      if (step) {
        raw = Math.round(raw / step) * step;
      }
      return Math.max(min, Math.min(max, raw));
    },
    [min, max, scale, step]
  );

  const norm = valueToNorm(value);
  const angle = MIN_ANGLE + norm * (MAX_ANGLE - MIN_ANGLE);
  const pointerColor = POINTER_BRIGHT_COLORS[accent];
  const railColor = RAIL_COLORS[accent];

  const displayValue = useMemo(() => {
    if (formatValue) return formatValue(value);
    if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(2)}k`;
    if (Math.abs(value) >= 100) return `${Math.round(value)}`;
    if (Math.abs(value) >= 10) return value.toFixed(1);
    return value.toFixed(2);
  }, [value, formatValue]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = { y: e.clientY, norm };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dy = dragStartRef.current.y - e.clientY;
    const sensitivity = e.shiftKey ? 700 : 160;
    const nextNorm = Math.max(0, Math.min(1, dragStartRef.current.norm + dy / sensitivity));
    onChange(normToValue(nextNorm));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleDoubleClick = () => {
    onChange(defaultValue);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      const delta = e.shiftKey ? 0.008 : 0.03;
      const nextNorm = Math.max(0, Math.min(1, valueToNorm(value) + dir * delta));
      onChange(normToValue(nextNorm));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [value, valueToNorm, normToValue, onChange]);

  // Generate 11 radial tick marks from -135 to +135
  const ticks = useMemo(() => {
    const count = 11;
    const cx = wellSize / 2;
    const cy = wellSize / 2;
    const rInner = pxSize / 2 + 2;
    const rOuter = pxSize / 2 + 5.5;
    return Array.from({ length: count }, (_, i) => {
      const tNorm = i / (count - 1);
      const deg = MIN_ANGLE + tNorm * (MAX_ANGLE - MIN_ANGLE) - 90;
      const rad = (deg * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * rInner;
      const y1 = cy + Math.sin(rad) * rInner;
      const x2 = cx + Math.cos(rad) * rOuter;
      const y2 = cy + Math.sin(rad) * rOuter;
      const isLit = bipolar
        ? (norm >= 0.5 && tNorm >= 0.5 && tNorm <= norm + 0.02) ||
          (norm < 0.5 && tNorm <= 0.5 && tNorm >= norm - 0.02)
        : tNorm <= norm + 0.02;
      return { x1, y1, x2, y2, isLit, isCenter: bipolar && i === 5 };
    });
  }, [wellSize, pxSize, norm, bipolar]);

  const cx = wellSize / 2;
  const cy = wellSize / 2;
  const capRadius = pxSize * 0.44;

  return (
    <div
      className="relative flex flex-col items-center select-none group"
      onMouseEnter={() => {
        setIsHovered(true);
        if (learnMode && learnInfo && onLearnHover) {
          onLearnHover(learnInfo);
        }
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        if (learnMode && onLearnHover) {
          onLearnHover(null);
        }
      }}
    >
      {/* Live Value Readout Tooltip */}
      {(isDragging || isHovered) && (
        <div className="pointer-events-none absolute -top-7 z-30 whitespace-nowrap rounded bg-[#0E1013]/95 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-tight text-[#F3E9D2] shadow-lg ring-1 ring-white/15">
          {displayValue}
        </div>
      )}

      {/* Recessed Circular Well + SVG Knob */}
      <div
        ref={containerRef}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        style={{ width: wellSize, height: wellSize }}
        className={`relative flex items-center justify-center rounded-full hardware-well cursor-ns-resize touch-none transition-shadow ${
          learnMode ? 'ring-1 ring-amber-400/30 hover:ring-amber-400/80' : ''
        }`}
      >
        <svg width={wellSize} height={wellSize} viewBox={`0 0 ${wellSize} ${wellSize}`} className="overflow-visible">
          <defs>
            {/* Fixed directional top-left studio lighting gradient */}
            <linearGradient id={`capGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B414A" />
              <stop offset="50%" stopColor="#262A30" />
              <stop offset="100%" stopColor="#16181C" />
            </linearGradient>
            {/* Fixed cast shadow from top-left studio light */}
            <radialGradient id={`studioShadow-${uid}`} cx="58%" cy="62%" r="52%">
              <stop offset="55%" stopColor="rgba(0,0,0,0.65)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>

          {/* Radial Tick Marks */}
          {ticks.map((t, idx) => (
            <line
              key={idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.isCenter ? '#F3E9D2' : t.isLit ? pointerColor : '#464C56'}
              strokeWidth={t.isCenter ? 1.8 : 1.3}
              strokeLinecap="round"
              opacity={t.isLit || t.isCenter ? 0.95 : 0.65}
            />
          ))}

          {/* Fixed Studio Cast Shadow (does NOT rotate) */}
          <circle cx={cx + 2.2} cy={cy + 2.8} r={capRadius + 2} fill={`url(#studioShadow-${uid})`} />

          {/* Fixed Outer Knurled Skirt Base */}
          <circle
            cx={cx}
            cy={cy}
            r={capRadius + 1.5}
            fill="#141619"
            stroke="#0A0B0D"
            strokeWidth="1.2"
          />

          {/* Rotating Knob Cap + Knurl Ridges + Colour-Matched Pointer */}
          <g transform={`rotate(${angle} ${cx} ${cy})`}>
            {/* Knurled notches around perimeter */}
            <circle
              cx={cx}
              cy={cy}
              r={capRadius}
              fill={`url(#capGrad-${uid})`}
              stroke="#4B525D"
              strokeWidth="0.75"
              strokeDasharray="2 2.2"
            />
            {/* Smooth inner bevel */}
            <circle
              cx={cx}
              cy={cy}
              r={capRadius * 0.78}
              fill="#23272D"
              stroke={railColor}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            {/* Colour-matched pointer indicator */}
            <line
              x1={cx}
              y1={cy - capRadius * 0.25}
              x2={cx}
              y2={cy - capRadius + 1.5}
              stroke={pointerColor}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy - capRadius + 2} r="1.1" fill="#FFFFFF" opacity="0.85" />
          </g>

          {/* Fixed top-left specular rim highlight (does NOT rotate) */}
          <path
            d={`M ${cx - capRadius * 0.68} ${cy - capRadius * 0.25} A ${capRadius} ${capRadius} 0 0 1 ${cx + capRadius * 0.25} ${cy - capRadius * 0.68}`}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
            strokeLinecap="round"
            pointerEvents="none"
          />
        </svg>
      </div>

      {/* Hardware Label */}
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A8B0BC] group-hover:text-[#E6E8EB] transition-colors">
        {label}
      </span>
    </div>
  );
};
