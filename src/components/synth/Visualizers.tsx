import React, { useEffect, useRef } from 'react';
import { synthEngine } from '../../audio/FaustSynthEngine';
import { LEARN_TOOLTIPS } from '../../data/learnTooltips';

interface OscilloscopeProps {
  learnMode?: boolean;
  onLearnHover?: (info: { title: string; description: string } | null) => void;
}

export const Oscilloscope: React.FC<OscilloscopeProps> = ({ learnMode, onLearnHover }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let rafId = 0;
    const buffer = new Float32Array(2048);

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 220;
      const h = canvas.clientHeight || 42;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Dark CRT phosphor background
      ctx.fillStyle = '#0D1014';
      ctx.fillRect(0, 0, w, h);

      // Subtle graticule grid
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 1; x < 4; x++) {
        ctx.moveTo((w / 4) * x, 0);
        ctx.lineTo((w / 4) * x, h);
      }
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const analyser = synthEngine.getAnalyser();
      if (analyser) {
        analyser.getFloatTimeDomainData(buffer);
      } else {
        buffer.fill(0);
      }

      // Find rising zero-crossing for stable trigger
      let triggerIdx = 0;
      for (let i = 1; i < buffer.length / 2; i++) {
        if (buffer[i - 1] < 0 && buffer[i] >= 0) {
          triggerIdx = i;
          break;
        }
      }

      const sliceCount = 512;
      ctx.save();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
      ctx.shadowBlur = 6;
      ctx.beginPath();

      for (let i = 0; i < sliceCount; i++) {
        const sample = buffer[triggerIdx + i] ?? 0;
        const x = (i / (sliceCount - 1)) * w;
        const y = h / 2 - sample * (h * 0.42);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-[#0D1014] p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] ring-1 ${
        learnMode ? 'ring-amber-400/40 hover:ring-amber-400' : 'ring-white/10'
      }`}
      onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.oscilloscope)}
      onMouseLeave={() => learnMode && onLearnHover?.(null)}
    >
      <div className="mb-0.5 flex items-center justify-between px-1">
        <span className="font-mono text-[8px] font-semibold uppercase tracking-widest text-[#6B7685]">
          SCOPE // OUTPUT
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-sky-400/80 shadow-[0_0_5px_rgba(56,189,248,0.8)]" />
      </div>
      <canvas ref={canvasRef} width={220} height={62} className="block h-[42px] w-full rounded" />
    </div>
  );
};

interface FilterCurveDisplayProps {
  cutoff: number;
  resonance: number;
  contour: number;
  learnMode?: boolean;
  onLearnHover?: (info: { title: string; description: string } | null) => void;
}

export const FilterCurveDisplay: React.FC<FilterCurveDisplayProps> = ({
  cutoff,
  resonance,
  contour,
  learnMode,
  onLearnHover,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 220;
    const h = canvas.clientHeight || 42;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#0D1014';
    ctx.fillRect(0, 0, w, h);

    // Log grid lines (100Hz, 1kHz, 10kHz)
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    [100, 1000, 10000].forEach((f) => {
      const x = (Math.log10(f / 20) / Math.log10(20000 / 20)) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    });

    // Contour target indicator
    const envTargetHz = Math.max(20, Math.min(19500, cutoff * Math.pow(2, contour * 4.5)));
    const envX = (Math.log10(envTargetHz / 20) / Math.log10(20000 / 20)) * w;
    const cutX = (Math.log10(Math.max(20, cutoff) / 20) / Math.log10(20000 / 20)) * w;

    // Draw contour range band
    if (Math.abs(contour) > 0.03) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
      const minX = Math.min(cutX, envX);
      const bandW = Math.abs(envX - cutX);
      ctx.fillRect(minX, 0, bandW, h);
    }

    // Draw 24dB/oct ladder filter magnitude curve
    const q = 0.707 + resonance * 12.0;
    ctx.save();
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(244, 63, 94, 0.5)';
    ctx.shadowBlur = 5;
    ctx.beginPath();

    for (let px = 0; px < w; px++) {
      const normX = px / (w - 1);
      const f = 20 * Math.pow(1000, normX);
      const ratio = f / Math.max(20, cutoff);
      // 4-pole ladder approximation with resonant peak
      const mag4 = 1 / Math.sqrt(Math.pow(1 - ratio * ratio, 2) + Math.pow(ratio / q, 2));
      const slope = 1 / Math.sqrt(1 + Math.pow(ratio, 8));
      const combined = Math.min(3.5, mag4 * 0.65 + slope * 0.35);
      const db = 20 * Math.log10(Math.max(0.01, combined));
      // Map +14dB..-36dB to canvas Y
      const yNorm = 1 - (db + 32) / 46;
      const y = Math.max(3, Math.min(h - 2, yNorm * h));
      if (px === 0) ctx.moveTo(px, y);
      else ctx.lineTo(px, y);
    }
    ctx.stroke();
    ctx.restore();

    // Cutoff vertical marker
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(cutX, 0);
    ctx.lineTo(cutX, h);
    ctx.stroke();
    ctx.setLineDash([]);
  }, [cutoff, resonance, contour]);

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-[#0D1014] p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] ring-1 ${
        learnMode ? 'ring-amber-400/40 hover:ring-amber-400' : 'ring-white/10'
      }`}
      onMouseEnter={() => learnMode && onLearnHover?.(LEARN_TOOLTIPS.filterDisplay)}
      onMouseLeave={() => learnMode && onLearnHover?.(null)}
    >
      <div className="mb-0.5 flex items-center justify-between px-1">
        <span className="font-mono text-[8px] font-semibold uppercase tracking-widest text-[#6B7685]">
          24dB LADDER // {cutoff >= 1000 ? `${(cutoff / 1000).toFixed(1)}kHz` : `${Math.round(cutoff)}Hz`}
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500/85 shadow-[0_0_5px_rgba(244,63,94,0.8)]" />
      </div>
      <canvas ref={canvasRef} width={220} height={62} className="block h-[42px] w-full rounded" />
    </div>
  );
};
