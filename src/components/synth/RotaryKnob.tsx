import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

export type RailAccent = 'teal' | 'olive' | 'crimson' | 'amber' | 'mustard' | 'blue';

export const RAIL_COLORS: Record<RailAccent, string> = {
  teal: '#1B6B85',
  olive: '#5D872C',
  crimson: '#A82E5B',
  amber: '#CF8A1E',
  mustard: '#C4A623',
  blue: '#21679E',
};

const POINTER_BRIGHT_COLORS: Record<RailAccent, string> = {
  teal: '#5CE1E6',
  olive: '#B4F056',
  crimson: '#FF6B9D',
  amber: '#FFD166',
  mustard: '#FFE66D',
  blue: '#64B5F6',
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
  size?: 'sm' | 'md' | 'lg' | 'xl';
  coloredCap?: boolean;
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
  coloredCap = false,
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

  const pxSize =
    size === 'xl' ? 84 : size === 'lg' ? 68 : size === 'md' ? 56 : 48;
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
  const pointerColor = coloredCap ? '#FFFFFF' : POINTER_BRIGHT_COLORS[accent];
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
    const sensitivity = e.shiftKey ? 700 : 155;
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

  const ticks = useMemo(() => {
    const count = size === 'xl' ? 17 : 13;
    const cx = wellSize / 2;
    const cy = wellSize / 2;
    const rInner = pxSize / 2 + 2;
    const rOuter = pxSize / 2 + 6.5;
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
      return { x1, y1, x2, y2, isLit, isCenter: bipolar && i === Math.floor(count / 2) };
    });
  }, [wellSize, pxSize, norm, bipolar, size]);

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
        <div className="pointer-events-none absolute -top-7 z-30 whitespace-nowrap rounded-md bg-[#0E1013]/95 px-2 py-0.5 font-mono text-[10px] font-bold tracking-tight text-[#F3E9D2] shadow-xl ring-1 ring-white/20">
          {displayValue}
        </div>
      )}

      {/* Recessed 3D Circular Well + Fat Knurled Knob */}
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
        className={`relative flex items-center justify-center rounded-full bg-[#121519] shadow-[inset_0_4px_9px_rgba(0,0,0,0.92),inset_0_0_0_1px_rgba(0,0,0,0.75),0_1px_0_rgba(255,255,255,0.18)] cursor-ns-resize touch-none transition-shadow ${
          learnMode ? 'ring-2 ring-amber-300/60 hover:ring-amber-300' : ''
        }`}
      >
        <svg width={wellSize} height={wellSize} viewBox={`0 0 ${wellSize} ${wellSize}`} className="overflow-visible">
          <defs>
            {/* Fixed directional top-left studio lighting gradient */}
            <linearGradient id={`capGrad-${uid}`} x1="15%" y1="10%" x2="88%" y2="92%">
              <stop offset="0%" stopColor={coloredCap ? '#4FA3E3' : '#434954'} />
              <stop offset="48%" stopColor={coloredCap ? '#2675B5' : '#262B32'} />
              <stop offset="100%" stopColor={coloredCap ? '#124673' : '#13161A'} />
            </linearGradient>
            {/* 3D cylindrical skirt gradient */}
            <linearGradient id={`skirtGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={coloredCap ? '#1E5E94' : '#2C3139'} />
              <stop offset="100%" stopColor="#090B0D" />
            </linearGradient>
            {/* Fixed cast shadow from top-left studio light */}
            <radialGradient id={`studioShadow-${uid}`} cx="56%" cy="62%" r="54%">
              <stop offset="50%" stopColor="rgba(0,0,0,0.82)" />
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
              stroke={t.isCenter ? '#FFFFFF' : t.isLit ? pointerColor : 'rgba(255,255,255,0.42)'}
              strokeWidth={t.isCenter || size === 'xl' ? 2 : 1.4}
              strokeLinecap="round"
              opacity={t.isLit || t.isCenter ? 0.98 : 0.7}
            />
          ))}

          {/* Fixed Studio Cast Shadow (does NOT rotate) */}
          <circle cx={cx + 3} cy={cy + 4} r={capRadius + 3.5} fill={`url(#studioShadow-${uid})`} />

          {/* Fixed 3D Outer Skirt Base */}
          <circle
            cx={cx}
            cy={cy + 1.5}
            r={capRadius + 2.5}
            fill={`url(#skirtGrad-${uid})`}
            stroke="#080A0C"
            strokeWidth="1.5"
          />

          {/* Rotating Fat Knurled Knob Cap + Colour-Matched Pointer */}
          <g transform={`rotate(${angle} ${cx} ${cy})`}>
            {/* Thick ribbed knurled perimeter */}
            <circle
              cx={cx}
              cy={cy}
              r={capRadius + 1}
              fill={coloredCap ? '#185487' : '#1E2228'}
              stroke={coloredCap ? '#63B3ED' : '#555D6A'}
              strokeOpacity="0.65"
              strokeWidth="2.4"
              strokeDasharray="2.2 2.2"
            />
            {/* Raised beveled top face */}
            <circle
              cx={cx}
              cy={cy}
              r={capRadius * 0.84}
              fill={`url(#capGrad-${uid})`}
              stroke={coloredCap ? 'rgba(255,255,255,0.3)' : railColor}
              strokeOpacity={coloredCap ? 0.45 : 0.45}
              strokeWidth="1.2"
            />
            {/* Bold colour-matched pointer indicator */}
            <line
              x1={cx}
              y1={cy - capRadius * 0.22}
              x2={cx}
              y2={cy - capRadius * 0.82}
              stroke={pointerColor}
              strokeWidth={size === 'xl' ? 4 : 3}
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy - capRadius * 0.78} r={size === 'xl' ? 2 : 1.4} fill="#FFFFFF" opacity="0.92" />
          </g>

          {/* Fixed top-left specular rim highlight (does NOT rotate) */}
          <path
            d={`M ${cx - capRadius * 0.72} ${cy - capRadius * 0.22} A ${capRadius * 0.84} ${capRadius * 0.84} 0 0 1 ${cx + capRadius * 0.25} ${cy - capRadius * 0.72}`}
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.4"
            strokeLinecap="round"
            pointerEvents="none"
          />
        </svg>
      </div>

      {/* Hardware Label */}
      <span className="mt-1 whitespace-pre-line leading-tight text-[10px] font-bold uppercase tracking-[0.09em] text-white/90 drop-shadow-sm group-hover:text-white transition-colors text-center">
        {label}
      </span>
    </div>
  );
};
