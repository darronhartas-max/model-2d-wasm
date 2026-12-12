import React, { useEffect, useRef, useState } from 'react';
import { Download, Film, Link2, Music, Share2, Square, Video, X } from 'lucide-react';
import { synthEngine } from '../../audio/FaustSynthEngine';
import { drumMachine } from '../../audio/DrumMachineEngine';
import { getSavedCreatorHandle, saveCreatorHandle } from '../../services/PatchRepository';
import { SynthParams } from '../../types/synth';
import { encodeWav16BitStereo } from '../../utils/wavEncoder';

export type VideoAspect = '9:16' | '16:9';
export type ClipStyle = 'pan' | 'cuts' | 'hero-dial' | 'waterfall';

interface ClipStyleMeta {
  id: ClipStyle;
  name: string;
  subtitle: string;
  accent: string;
}

const CLIP_STYLES: ClipStyleMeta[] = [
  {
    id: 'pan',
    name: 'Pan & Groove',
    subtitle: 'Slow rack pan + scope & keys',
    accent: '#CF8A1E',
  },
  {
    id: 'cuts',
    name: 'Beat-Sync Quick Cuts',
    subtitle: 'Beat-locked macro zoom cuts',
    accent: '#F43F5E',
  },
  {
    id: 'hero-dial',
    name: '3D Hero Dial',
    subtitle: 'Macro 3D Cutoff dial + LED ring',
    accent: '#38BDF8',
  },
  {
    id: 'waterfall',
    name: 'Scope & Waterfall',
    subtitle: 'CRT Scope + rising note trails',
    accent: '#84CC16',
  },
];

interface NoteParticle {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  alpha: number;
}

interface SocialRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  s1PresetName: string;
  s2PresetName: string;
  bpm: number;
  activeNotes: number[];
  activeParams: SynthParams;
  onCopyShareLink: () => void;
}

function drawKeyboard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  activeNotes: number[],
  whiteLitColor: string,
  blackLitColor: string
) {
  const whiteCount = 18;
  const kw = width / whiteCount;
  const isBlack = [false, true, false, true, false, false, true, false, true, false, true, false];
  const baseMidi = 48;

  let wIdx = 0;
  for (let i = 0; i < 30; i++) {
    const midi = baseMidi + i;
    if (!isBlack[midi % 12]) {
      const active = activeNotes.includes(midi);
      ctx.fillStyle = active ? whiteLitColor : '#EDE8DC';
      ctx.beginPath();
      ctx.roundRect(x + wIdx * kw, y, kw - 2, height, [0, 0, 5, 5]);
      ctx.fill();
      wIdx++;
    }
  }
  wIdx = 0;
  for (let i = 0; i < 30; i++) {
    const midi = baseMidi + i;
    if (!isBlack[midi % 12]) {
      wIdx++;
    } else {
      const active = activeNotes.includes(midi);
      ctx.fillStyle = active ? blackLitColor : '#15181D';
      ctx.beginPath();
      ctx.roundRect(x + wIdx * kw - kw * 0.32, y, kw * 0.64, height * 0.62, [0, 0, 4, 4]);
      ctx.fill();
    }
  }
}

function drawOscilloscope(
  ctx: CanvasRenderingContext2D,
  buffer: Float32Array,
  x: number,
  y: number,
  w: number,
  h: number,
  strokeColor: string,
  lineWidth = 4
) {
  let triggerIdx = 0;
  for (let i = 1; i < buffer.length / 2; i++) {
    if (buffer[i - 1] < 0 && buffer[i] >= 0) {
      triggerIdx = i;
      break;
    }
  }

  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.shadowColor = strokeColor;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  const slice = 512;
  for (let i = 0; i < slice; i++) {
    const s = buffer[triggerIdx + i] ?? 0;
    const px = x + (i / (slice - 1)) * w;
    const py = y + h / 2 - s * (h * 0.42);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

export const SocialRecordModal: React.FC<SocialRecordModalProps> = ({
  isOpen,
  onClose,
  s1PresetName,
  s2PresetName,
  bpm,
  activeNotes,
  activeParams,
  onCopyShareLink,
}) => {
  const [aspect, setAspect] = useState<VideoAspect>('9:16');
  const [clipStyle, setClipStyle] = useState<ClipStyle>('pan');
  const [handle, setHandle] = useState(() => getSavedCreatorHandle());
  const [isRecording, setIsRecording] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedExt, setRecordedExt] = useState<'webm' | 'mp4'>('webm');
  const [wavBars, setWavBars] = useState<2 | 4>(2);
  const [isWavRecording, setIsWavRecording] = useState(false);
  const [wavProgress, setWavProgress] = useState(0);
  const [wavUrl, setWavUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const wavCleanupRef = useRef<(() => void) | null>(null);
  const activeNotesRef = useRef<number[]>(activeNotes);
  const activeParamsRef = useRef<SynthParams>(activeParams);
  const beatStepRef = useRef(0);
  const lastBeatTimeRef = useRef(performance.now());
  const particlesRef = useRef<NoteParticle[]>([]);

  useEffect(() => {
    activeNotesRef.current = activeNotes;
  }, [activeNotes]);

  useEffect(() => {
    activeParamsRef.current = activeParams;
  }, [activeParams]);

  useEffect(() => {
    const unsub = drumMachine.onStep((step) => {
      if (step % 4 === 0 && step !== beatStepRef.current) {
        lastBeatTimeRef.current = performance.now();
      }
      beatStepRef.current = step;
    });
    return unsub;
  }, []);

  useEffect(() => {
    return () => {
      wavCleanupRef.current?.();
    };
  }, []);

  const handleToggleWavCapture = async () => {
    if (isWavRecording) {
      wavCleanupRef.current?.();
      return;
    }

    setError(null);
    await synthEngine.ensureResumed();
    const ctx = synthEngine.getAudioContext();
    const mixBus = synthEngine.getMixBus();
    if (!ctx || !mixBus) {
      setError('Audio engine is not initialized yet. Click POWER ON first.');
      return;
    }

    if (wavUrl) {
      URL.revokeObjectURL(wavUrl);
      setWavUrl(null);
    }

    const targetSamples = Math.round(ctx.sampleRate * (60 / bpm) * (wavBars * 4));
    const leftChunks: Float32Array[] = [];
    const rightChunks: Float32Array[] = [];
    let captured = 0;
    let finished = false;

    const processor = ctx.createScriptProcessor(4096, 2, 2);
    const silentGain = ctx.createGain();
    silentGain.gain.value = 0;

    const finishCapture = () => {
      if (finished) return;
      finished = true;
      try {
        mixBus.disconnect(processor);
        processor.disconnect();
        silentGain.disconnect();
      } catch {
        // ignore disconnect errors
      }
      wavCleanupRef.current = null;
      setIsWavRecording(false);
      setWavProgress(100);

      if (leftChunks.length === 0) return;
      const blob = encodeWav16BitStereo(leftChunks, rightChunks, ctx.sampleRate, targetSamples);
      const url = URL.createObjectURL(blob);
      setWavUrl(url);

      const a = document.createElement('a');
      a.href = url;
      a.download = `model-2d-${bpm}bpm-${wavBars}bars.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };

    processor.onaudioprocess = (ev) => {
      if (finished) return;
      const inL = ev.inputBuffer.getChannelData(0);
      const inR =
        ev.inputBuffer.numberOfChannels > 1 ? ev.inputBuffer.getChannelData(1) : inL;
      leftChunks.push(new Float32Array(inL));
      rightChunks.push(new Float32Array(inR));
      captured += inL.length;
      setWavProgress(Math.min(100, Math.round((captured / targetSamples) * 100)));
      if (captured >= targetSamples) {
        finishCapture();
      }
    };

    mixBus.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(ctx.destination);
    wavCleanupRef.current = finishCapture;
    setWavProgress(0);
    setIsWavRecording(true);
  };

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  useEffect(() => {
    if (!isRecording) return;
    const start = Date.now();
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [isRecording]);

  useEffect(() => {
    if (!isOpen) return;
    let rafId = 0;
    const buffer = new Float32Array(2048);
    const startTime = performance.now();
    const isBlack = [false, true, false, true, false, false, true, false, true, false, true, false];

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

      const w = canvas.width;
      const h = canvas.height;
      const elapsed = (performance.now() - startTime) / 1000;
      const params = activeParamsRef.current;
      const notes = activeNotesRef.current;

      const analyser = synthEngine.getAnalyser();
      if (analyser) {
        analyser.getFloatTimeDomainData(buffer);
      } else {
        buffer.fill(0);
      }

      // Compute beat phase even when drums are off (fallback to BPM timer)
      const beatSec = 60 / bpm;
      const beatIndex = drumMachine.getIsRunning()
        ? Math.floor(beatStepRef.current / 4)
        : Math.floor(elapsed / beatSec);
      const beatFrac = drumMachine.getIsRunning()
        ? (performance.now() - lastBeatTimeRef.current) / (beatSec * 1000)
        : (elapsed % beatSec) / beatSec;
      const zoomPunch = 1 + Math.max(0, 1 - beatFrac * 3.5) * 0.045;

      // Clear & draw background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (clipStyle === 'cuts') {
        bg.addColorStop(0, '#270B16');
        bg.addColorStop(1, '#08090C');
      } else if (clipStyle === 'hero-dial') {
        bg.addColorStop(0, '#102033');
        bg.addColorStop(1, '#090B0E');
      } else if (clipStyle === 'waterfall') {
        bg.addColorStop(0, '#0D1922');
        bg.addColorStop(1, '#06080B');
      } else {
        bg.addColorStop(0, '#2B2017');
        bg.addColorStop(1, '#101216');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // ========================================================
      // CLIP STYLE 1: PAN & GROOVE
      // ========================================================
      if (clipStyle === 'pan') {
        const synthWidth = 1120;
        const safeRight = aspect === '9:16' ? 115 : 42;
        const safeW = w - 42 - safeRight;
        const panTravel = Math.max(0, synthWidth - safeW);
        const panNorm = 0.5 - 0.5 * Math.cos(elapsed * 0.45);
        const panX = aspect === '9:16' ? 42 - panNorm * panTravel : (w - synthWidth) / 2;
        const railY = aspect === '9:16' ? 230 : 135;
        const railH = aspect === '9:16' ? 210 : 170;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(36, railY - 10, safeW + 12, railH + 20, 20);
        ctx.clip();

        const rails = [
          { name: 'LFO / GLIDE', color: '#21679E', knobs: 4 },
          { name: 'OSCILLATORS', color: '#1B6B85', knobs: 4 },
          { name: 'MIXER', color: '#5D872C', knobs: 3 },
          { name: '303 / MOOG FILTER', color: '#A82E5B', knobs: 4 },
          { name: 'ENVELOPES', color: '#CF8A1E', knobs: 4 },
          { name: 'FX & MASTER', color: '#21679E', knobs: 4 },
        ];

        let curX = panX;
        rails.forEach((r) => {
          const rw = 176;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.roundRect(curX, railY, rw, railH, 14);
          ctx.fill();

          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.font = 'bold 12px Inter, sans-serif';
          ctx.fillText(r.name, curX + 14, railY + 26);

          for (let k = 0; k < r.knobs; k++) {
            const kx = curX + 44 + (k % 2) * 86;
            const ky = railY + 74 + Math.floor(k / 2) * 74;
            ctx.fillStyle = '#14171A';
            ctx.beginPath();
            ctx.arc(kx, ky, 22, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#FFD166';
            ctx.lineWidth = 3;
            const ang = -2.2 + Math.sin(elapsed * 0.9 + k) * 0.45;
            ctx.beginPath();
            ctx.moveTo(kx, ky);
            ctx.lineTo(kx + Math.cos(ang) * 18, ky + Math.sin(ang) * 18);
            ctx.stroke();
          }
          curX += rw + 12;
        });
        ctx.restore();

        const scopeY = aspect === '9:16' ? 468 : 340;
        const scopeH = aspect === '9:16' ? 225 : 185;
        ctx.fillStyle = '#0A0C10';
        ctx.beginPath();
        ctx.roundRect(42, scopeY, safeW, scopeH, 16);
        ctx.fill();
        drawOscilloscope(ctx, buffer, 54, scopeY, safeW - 24, scopeH, '#FFD166', 4);

        const kbY = aspect === '9:16' ? 715 : 545;
        const kbH = aspect === '9:16' ? 145 : 105;
        drawKeyboard(ctx, 42, kbY, safeW, kbH, notes, '#CF8A1E', '#38BDF8');
      }

      // ========================================================
      // CLIP STYLE 2: BEAT-SYNC QUICK CUTS
      // ========================================================
      else if (clipStyle === 'cuts') {
        const shot = beatIndex % 4; // 0: Filter Curve, 1: Oscillators Macro, 2: Keys Macro, 3: Full Scope
        const safeRight = aspect === '9:16' ? 115 : 48;
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(zoomPunch, zoomPunch);
        ctx.translate(-w / 2, -h / 2);

        const cardX = 42;
        const cardY = aspect === '9:16' ? 235 : 150;
        const cardW = w - cardX - safeRight;
        const cardH = aspect === '9:16' ? 620 : 420;

        ctx.fillStyle = '#12151A';
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 24);
        ctx.fill();
        ctx.strokeStyle = '#F43F5E';
        ctx.lineWidth = 3;
        ctx.stroke();

        if (shot === 0) {
          // Shot A: Macro Filter Curve + Resonance Peak
          ctx.fillStyle = '#F43F5E';
          ctx.font = 'bold 22px "JetBrains Mono", monospace';
          ctx.fillText(
            params.filterMode > 0.5 ? 'SHOT 01 // 303 DIODE FILTER' : 'SHOT 01 // 24dB LADDER',
            cardX + 28,
            cardY + 46
          );
          ctx.save();
          ctx.strokeStyle = '#FB7185';
          ctx.lineWidth = 6;
          ctx.shadowColor = '#F43F5E';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          const q = 0.707 + params.resonance * 12;
          for (let px = 0; px < cardW - 60; px++) {
            const f = 20 * Math.pow(1000, px / (cardW - 60));
            const ratio = f / Math.max(20, params.cutoff);
            const mag4 = 1 / Math.sqrt(Math.pow(1 - ratio * ratio, 2) + Math.pow(ratio / q, 2));
            const slope = 1 / Math.sqrt(1 + Math.pow(ratio, 8));
            const db = 20 * Math.log10(Math.max(0.01, Math.min(3.5, mag4 * 0.65 + slope * 0.35)));
            const py = cardY + cardH * 0.62 - (db / 42) * (cardH * 0.5);
            if (px === 0) ctx.moveTo(cardX + 30 + px, py);
            else ctx.lineTo(cardX + 30 + px, py);
          }
          ctx.stroke();
          ctx.restore();
        } else if (shot === 1) {
          // Shot B: Macro Oscillators Rail
          ctx.fillStyle = '#1B6B85';
          ctx.beginPath();
          ctx.roundRect(cardX + 24, cardY + 24, cardW - 48, cardH - 48, 18);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 22px "JetBrains Mono", monospace';
          ctx.fillText('SHOT 02 // DUAL OSCILLATORS', cardX + 46, cardY + 68);
          for (let i = 0; i < 4; i++) {
            const kx = cardX + cardW * (i % 2 === 0 ? 0.32 : 0.68);
            const ky = cardY + cardH * (i < 2 ? 0.42 : 0.74);
            ctx.fillStyle = '#14171A';
            ctx.beginPath();
            ctx.arc(kx, ky, 58, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#5CE1E6';
            ctx.lineWidth = 5;
            const ang = -2.1 + Math.sin(elapsed * 2 + i) * 0.8;
            ctx.beginPath();
            ctx.moveTo(kx, ky);
            ctx.lineTo(kx + Math.cos(ang) * 48, ky + Math.sin(ang) * 48);
            ctx.stroke();
          }
        } else if (shot === 2) {
          // Shot C: Macro Keyboard Close-up
          ctx.fillStyle = '#F43F5E';
          ctx.font = 'bold 22px "JetBrains Mono", monospace';
          ctx.fillText('SHOT 03 // LIVE PERFORMANCE', cardX + 28, cardY + 46);
          drawKeyboard(
            ctx,
            cardX + 24,
            cardY + 90,
            cardW - 48,
            cardH - 130,
            notes,
            '#F43F5E',
            '#FFD166'
          );
        } else {
          // Shot D: Full-Card Oscilloscope
          ctx.fillStyle = '#FB7185';
          ctx.font = 'bold 22px "JetBrains Mono", monospace';
          ctx.fillText('SHOT 04 // RAW OUTPUT SCOPE', cardX + 28, cardY + 46);
          drawOscilloscope(
            ctx,
            buffer,
            cardX + 24,
            cardY + 70,
            cardW - 48,
            cardH - 100,
            '#FB7185',
            6
          );
        }
        ctx.restore();
      }

      // ========================================================
      // CLIP STYLE 3: 3D HERO DIAL (Live Rotating Cutoff + LED Ring)
      // ========================================================
      else if (clipStyle === 'hero-dial') {
        const safeRight = aspect === '9:16' ? 115 : 48;
        const safeW = w - 42 - safeRight;
        const cx = aspect === '9:16' ? 42 + safeW / 2 : w / 2;
        const cy = aspect === '9:16' ? 445 : h * 0.46;
        const dialR = aspect === '9:16' ? 145 : 135;

        // Live cutoff normalized (20..20000 log)
        const cutoffNorm = Math.log(Math.max(20, params.cutoff) / 20) / Math.log(1000);
        const dialAngle = -Math.PI * 0.75 + cutoffNorm * (Math.PI * 1.5);

        // Outer reactive waveform circle
        ctx.save();
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        const ringSteps = 120;
        for (let i = 0; i <= ringSteps; i++) {
          const a = (i / ringSteps) * Math.PI * 2;
          const sample = buffer[(i * 4) % 512] ?? 0;
          const r = dialR + 58 + sample * 42;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        // Radial LED tick marks around dial
        for (let i = 0; i < 25; i++) {
          const tNorm = i / 24;
          const a = -Math.PI * 0.75 + tNorm * (Math.PI * 1.5) - Math.PI / 2;
          const lit = tNorm <= cutoffNorm + 0.02;
          ctx.strokeStyle = lit ? '#64B5F6' : 'rgba(255,255,255,0.22)';
          ctx.lineWidth = lit ? 4 : 2.5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (dialR + 14), cy + Math.sin(a) * (dialR + 14));
          ctx.lineTo(cx + Math.cos(a) * (dialR + 28), cy + Math.sin(a) * (dialR + 28));
          ctx.stroke();
        }

        // Fixed 3D cast shadow on desk/chassis
        ctx.fillStyle = 'rgba(0,0,0,0.68)';
        ctx.beginPath();
        ctx.arc(cx + 12, cy + 16, dialR + 6, 0, Math.PI * 2);
        ctx.fill();

        // Knurled outer skirt
        ctx.fillStyle = '#14171C';
        ctx.beginPath();
        ctx.arc(cx, cy, dialR + 4, 0, Math.PI * 2);
        ctx.fill();

        // 3D studio-lit blue dial cap
        const capGrad = ctx.createLinearGradient(cx - dialR, cy - dialR, cx + dialR, cy + dialR);
        capGrad.addColorStop(0, '#5BB5F5');
        capGrad.addColorStop(0.5, '#21679E');
        capGrad.addColorStop(1, '#0F385C');
        ctx.fillStyle = capGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, dialR * 0.86, 0, Math.PI * 2);
        ctx.fill();

        // Rotating white pointer
        const ptrA = dialAngle - Math.PI / 2;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ptrA) * (dialR * 0.25), cy + Math.sin(ptrA) * (dialR * 0.25));
        ctx.lineTo(cx + Math.cos(ptrA) * (dialR * 0.78), cy + Math.sin(ptrA) * (dialR * 0.78));
        ctx.stroke();

        // Live Cutoff & Fuzz Drive readout below dial
        ctx.fillStyle = '#E0F2FE';
        ctx.font = 'bold 22px "JetBrains Mono", monospace';
        const cutLabel =
          params.cutoff >= 1000
            ? `${(params.cutoff / 1000).toFixed(2)} kHz`
            : `${Math.round(params.cutoff)} Hz`;
        ctx.fillText(`CUTOFF: ${cutLabel}  •  RES: ${Math.round(params.resonance * 100)}%`, 42, cy + dialR + 95);

        if (aspect === '9:16') {
          drawKeyboard(ctx, 42, 725, safeW, 130, notes, '#38BDF8', '#FFD166');
        }
      }

      // ========================================================
      // CLIP STYLE 4: SCOPE & KEY WATERFALL
      // ========================================================
      else if (clipStyle === 'waterfall') {
        const safeRight = aspect === '9:16' ? 115 : 42;
        const safeW = w - 42 - safeRight;
        const scopeY = aspect === '9:16' ? 230 : 120;
        const scopeH = aspect === '9:16' ? 225 : 190;
        ctx.fillStyle = '#070A0E';
        ctx.beginPath();
        ctx.roundRect(42, scopeY, safeW, scopeH, 16);
        ctx.fill();
        drawOscilloscope(ctx, buffer, 54, scopeY, safeW - 24, scopeH, '#84CC16', 4.5);

        const kbY = aspect === '9:16' ? 720 : h - 180;
        const kbH = aspect === '9:16' ? 140 : 105;
        const wfTop = scopeY + scopeH + 10;
        const wfH = kbY - wfTop - 8;

        // Spawn rising neon note trails for active notes
        const kw = safeW / 18;
        notes.forEach((midi) => {
          const offset = midi - 48;
          if (offset >= 0 && offset < 30) {
            let whitesBefore = 0;
            for (let m = 48; m < midi; m++) {
              if (!isBlack[m % 12]) whitesBefore++;
            }
            const isBlk = isBlack[midi % 12];
            const px = isBlk
              ? 42 + whitesBefore * kw - kw * 0.3
              : 42 + whitesBefore * kw + 2;
            const pw = isBlk ? kw * 0.6 : kw - 4;
            particlesRef.current.push({
              x: px,
              y: kbY - 8,
              w: pw,
              h: 12,
              color: isBlk ? '#38BDF8' : '#84CC16',
              alpha: 0.9,
            });
          }
        });

        // Update & draw rising note trails
        ctx.save();
        ctx.beginPath();
        ctx.rect(42, wfTop, safeW, wfH);
        ctx.clip();
        particlesRef.current = particlesRef.current.filter((p) => p.y > wfTop - 20 && p.alpha > 0.04);
        particlesRef.current.forEach((p) => {
          p.y -= 5.5;
          p.alpha *= 0.97;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.roundRect(p.x, p.y, p.w, p.h, 4);
          ctx.fill();
        });
        ctx.restore();
        ctx.globalAlpha = 1;

        drawKeyboard(ctx, 42, kbY, safeW, kbH, notes, '#84CC16', '#38BDF8');
      }

      // Common Header Branding & Footer Watermark (placed inside TikTok / YT Shorts Safe Zones!)
      const headerY = aspect === '9:16' ? 168 : 62;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px Inter, sans-serif';
      ctx.fillText('MODEL 2D WASM', 42, headerY);

      const styleMeta = CLIP_STYLES.find((c) => c.id === clipStyle)!;
      ctx.fillStyle = styleMeta.accent;
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText(`BY DARRON H LEE  •  ${bpm} BPM // ${styleMeta.name.toUpperCase()}`, 42, headerY + 28);

      // Keep 9:16 footer text above y = 990 (h - 290) so TikTok/Shorts captions & buttons never overlap!
      const footerY = aspect === '9:16' ? h - 365 : h - 32;
      ctx.fillStyle = '#F3E9D2';
      ctx.font = 'bold 18px "JetBrains Mono", monospace';
      ctx.fillText(`S1: ${s1PresetName}`, 42, footerY);
      if (aspect === '9:16') {
        ctx.fillStyle = '#60A5FA';
        ctx.fillText(`S2: ${s2PresetName}`, 42, footerY + 28);
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.font = '600 16px Inter, sans-serif';
        ctx.fillText(
          handle.trim()
            ? `Patch by ${handle.trim()}  •  synthdepot.com`
            : 'Play this synth free at synthdepot.com',
          42,
          footerY + 62
        );
      } else {
        ctx.fillStyle = '#60A5FA';
        ctx.fillText(`S2: ${s2PresetName}`, 460, footerY);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, aspect, clipStyle, s1PresetName, s2PresetName, bpm, handle]);

  const handleStartRecording = async () => {
    setError(null);
    if (handle.trim()) saveCreatorHandle(handle);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }

    await synthEngine.ensureResumed();
    const audioStream = synthEngine.getRecordingStream();
    const canvas = canvasRef.current;
    if (!audioStream || !canvas) {
      setError('Audio engine not ready yet - click POWER ON first.');
      return;
    }

    const videoStream = canvas.captureStream(30);
    const combined = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioStream.getAudioTracks(),
    ]);

    const mimeCandidates = [
      { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' as const },
      { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' as const },
      { mime: 'video/webm', ext: 'webm' as const },
    ];
    const picked = mimeCandidates.find((c) => MediaRecorder.isTypeSupported(c.mime));

    try {
      const recorder = picked
        ? new MediaRecorder(combined, { mimeType: picked.mime, videoBitsPerSecond: 3_500_000 })
        : new MediaRecorder(combined);

      setRecordedExt(picked?.ext ?? 'webm');
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' });
        setRecordedUrl(URL.createObjectURL(blob));
        setIsRecording(false);
        setIsMinimized(false);
      };

      recorder.start(250);
      recorderRef.current = recorder;
      setElapsedSec(0);
      setIsRecording(true);
      setIsMinimized(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'MediaRecorder not supported in this browser.');
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  if (!isOpen) return null;

  const canvasW = aspect === '9:16' ? 720 : 1280;
  const canvasH = aspect === '9:16' ? 1280 : 720;

  return (
    <>
      {/* Floating non-blocking REC pill so user can tweak all dials & keys while recording */}
      {isRecording && isMinimized && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-2xl bg-[#16191D]/95 px-4 py-2.5 shadow-[0_12px_35px_rgba(0,0,0,0.85)] ring-2 ring-rose-500/80 backdrop-blur-md">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping" />
          <div className="flex flex-col">
            <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-white">
              REC {elapsedSec}s
            </span>
            <span className="text-[10px] text-[#9AA2AE]">
              Tweak dials &amp; play keys live!
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="rounded-lg bg-[#252A30] px-2.5 py-1.5 text-[11px] font-bold text-[#E6E8EB] ring-1 ring-white/15 hover:bg-white/10 cursor-pointer"
          >
            Preview
          </button>
          <button
            type="button"
            onClick={handleStopRecording}
            className="flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-rose-500 cursor-pointer"
          >
            <Square className="h-3 w-3 fill-current" /> Stop
          </button>
        </div>
      )}

      {/* Keep modal + canvas mounted at all times while open so captureStream never drops */}
      <div
        className={
          isRecording && isMinimized
            ? 'fixed -left-[9999px] top-0 opacity-0 pointer-events-none'
            : 'fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm'
        }
      >
        <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-[#1C2026] shadow-2xl ring-1 ring-white/15">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Video className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Social Video &amp; Audio Recorder
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isRecording) handleStopRecording();
              onClose();
            }}
            className="rounded-lg p-1 text-[#8E96A3] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 overflow-y-auto p-5 md:grid-cols-2">
          {/* Left: Controls */}
          <div className="flex flex-col gap-3.5">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#9AA2AE]">
                Video Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => setAspect('9:16')}
                  className={`rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                    aspect === '9:16'
                      ? 'bg-[#1976D2] text-white shadow'
                      : 'bg-[#14171A] text-[#9AA2AE] ring-1 ring-white/10'
                  }`}
                >
                  9:16 Short (TikTok / Reels)
                </button>
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => setAspect('16:9')}
                  className={`rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                    aspect === '16:9'
                      ? 'bg-[#1976D2] text-white shadow'
                      : 'bg-[#14171A] text-[#9AA2AE] ring-1 ring-white/10'
                  }`}
                >
                  16:9 Landscape (FB / X / YT)
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#9AA2AE]">
                Clip Style (Camera &amp; Motion)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CLIP_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    disabled={isRecording}
                    onClick={() => setClipStyle(style.id)}
                    className={`flex flex-col items-start rounded-lg px-3 py-2 text-left transition-all cursor-pointer ${
                      clipStyle === style.id
                        ? 'bg-[#282D35] text-white ring-2 ring-amber-400'
                        : 'bg-[#14171A] text-[#9AA2AE] ring-1 ring-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: style.accent }}
                      />
                      {style.name}
                    </div>
                    <span className="mt-0.5 text-[10px] text-[#7E8794]">{style.subtitle}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#9AA2AE]">
                Creator Handle (Watermark)
              </label>
              <input
                type="text"
                value={handle}
                disabled={isRecording}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@yourhandle"
                className="w-full rounded-lg bg-[#14171A] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#1976D2]"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-300 ring-1 ring-rose-500/30">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={() => void handleStartRecording()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg hover:bg-rose-500 cursor-pointer"
                >
                  <Film className="h-4 w-4" /> Start Recording
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setIsMinimized(true)}
                    className="rounded-xl bg-[#252A30] px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/40 hover:bg-white/10 cursor-pointer"
                  >
                    Tweak Dials
                  </button>
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111316] shadow-lg animate-pulse cursor-pointer"
                  >
                    <Square className="h-4 w-4 fill-current" /> Stop ({elapsedSec}s)
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={onCopyShareLink}
                className="flex items-center gap-1.5 rounded-xl bg-[#252A30] px-3.5 py-2.5 text-xs font-bold text-[#E6E8EB] ring-1 ring-white/15 hover:bg-white/10 cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5" /> Copy Patch Link
              </button>
            </div>

            {/* 1-Click DAW .WAV Loop Export */}
            <div className="rounded-xl bg-[#14171A] p-3 ring-1 ring-white/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Music className="h-4 w-4 text-sky-400" />
                  <div>
                    <div className="text-xs font-bold text-white">
                      DAW .WAV Loop Export
                    </div>
                    <div className="text-[10px] text-[#8E96A3]">
                      Uncompressed 16-bit stereo PCM synced to {bpm} BPM
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="flex rounded-lg bg-[#0F1216] p-0.5 ring-1 ring-white/10">
                    {([2, 4] as const).map((bars) => (
                      <button
                        key={bars}
                        type="button"
                        disabled={isWavRecording}
                        onClick={() => setWavBars(bars)}
                        className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold cursor-pointer ${
                          wavBars === bars
                            ? 'bg-[#1976D2] text-white'
                            : 'text-[#8E96A3] hover:text-white'
                        }`}
                      >
                        {bars} Bars
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleToggleWavCapture()}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      isWavRecording
                        ? 'bg-amber-500 text-[#111316] animate-pulse'
                        : 'bg-[#15607A] text-white hover:bg-[#1B7898]'
                    }`}
                  >
                    {isWavRecording ? (
                      <>
                        <Square className="h-3 w-3 fill-current" /> {wavProgress}%
                      </>
                    ) : (
                      <>
                        <Download className="h-3.5 w-3.5" /> Export .WAV
                      </>
                    )}
                  </button>
                </div>
              </div>

              {wavUrl && (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                  <audio src={wavUrl} controls className="h-8 flex-1" />
                  <a
                    href={wavUrl}
                    download={`model-2d-${bpm}bpm-${wavBars}bars.wav`}
                    className="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500"
                  >
                    Save .WAV
                  </a>
                </div>
              )}
            </div>

            {recordedUrl && (
              <div className="rounded-xl bg-[#14171A] p-3 ring-1 ring-emerald-500/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300">
                    Clip Ready to Share!
                  </span>
                  <a
                    href={recordedUrl}
                    download={`model-2d-${clipStyle}-${aspect === '9:16' ? 'short' : 'wide'}.${recordedExt}`}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    <Download className="h-3.5 w-3.5" /> Download .{recordedExt}
                  </a>
                </div>
                <video
                  src={recordedUrl}
                  controls
                  loop
                  className="max-h-48 w-full rounded-lg bg-black"
                />
              </div>
            )}

            <p className="text-[11px] text-[#8E96A3] flex items-center gap-1.5">
              <Share2 className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
              Records Synth 1 + Synth 2 + Drums directly from the Web Audio mix bus. Keep playing while recording!
            </p>
          </div>

          {/* Right: Live Video Canvas Preview */}
          <div className="flex items-center justify-center rounded-xl bg-[#0D1014] p-3 ring-1 ring-white/10">
            <canvas
              ref={canvasRef}
              width={canvasW}
              height={canvasH}
              className={`rounded-lg shadow-2xl ${
                aspect === '9:16' ? 'max-h-[420px] w-auto' : 'w-full h-auto'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
    </>
  );
};
