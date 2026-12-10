import React, { useEffect, useRef, useState } from 'react';
import { Download, Film, Link2, Share2, Square, Video, X } from 'lucide-react';
import { synthEngine } from '../../audio/FaustSynthEngine';
import { drumMachine } from '../../audio/DrumMachineEngine';
import { getSavedCreatorHandle, saveCreatorHandle } from '../../services/PatchRepository';

export type VideoAspect = '9:16' | '16:9';
export type VideoLook = 'walnut' | 'cyber' | 'rave' | 'minimal';

interface LookTheme {
  id: VideoLook;
  name: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
  accent2: string;
  scopeColor: string;
  textColor: string;
}

const LOOK_THEMES: Record<VideoLook, LookTheme> = {
  walnut: {
    id: 'walnut',
    name: 'Studio Walnut',
    bgTop: '#2D2118',
    bgBottom: '#111316',
    accent: '#CF8A1E',
    accent2: '#64B5F6',
    scopeColor: '#FFD166',
    textColor: '#F3E9D2',
  },
  cyber: {
    id: 'cyber',
    name: 'Neon Cyber',
    bgTop: '#10142B',
    bgBottom: '#070812',
    accent: '#38BDF8',
    accent2: '#F43F5E',
    scopeColor: '#38BDF8',
    textColor: '#E0F2FE',
  },
  rave: {
    id: 'rave',
    name: 'Blood Rave 303',
    bgTop: '#2E0A14',
    bgBottom: '#09090B',
    accent: '#F43F5E',
    accent2: '#FB923C',
    scopeColor: '#FB7185',
    textColor: '#FFE4E6',
  },
  minimal: {
    id: 'minimal',
    name: 'Minimal Editorial',
    bgTop: '#22262B',
    bgBottom: '#121417',
    accent: '#E6E8EB',
    accent2: '#64B5F6',
    scopeColor: '#FFFFFF',
    textColor: '#FFFFFF',
  },
};

interface SocialRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  s1PresetName: string;
  s2PresetName: string;
  bpm: number;
  activeNotes: number[];
  onCopyShareLink: () => void;
}

export const SocialRecordModal: React.FC<SocialRecordModalProps> = ({
  isOpen,
  onClose,
  s1PresetName,
  s2PresetName,
  bpm,
  activeNotes,
  onCopyShareLink,
}) => {
  const [aspect, setAspect] = useState<VideoAspect>('9:16');
  const [look, setLook] = useState<VideoLook>('walnut');
  const [handle, setHandle] = useState(() => getSavedCreatorHandle());
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedExt, setRecordedExt] = useState<'webm' | 'mp4'>('webm');
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const activeNotesRef = useRef<number[]>(activeNotes);
  const beatStepRef = useRef(0);

  useEffect(() => {
    activeNotesRef.current = activeNotes;
  }, [activeNotes]);

  useEffect(() => {
    const unsub = drumMachine.onStep((step) => {
      beatStepRef.current = step;
    });
    return unsub;
  }, []);

  // Cleanup recorded object URL
  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  // Timer while recording
  useEffect(() => {
    if (!isRecording) return;
    const start = Date.now();
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [isRecording]);

  // Live 30fps animated Canvas renderer (also previews the selected Look & Aspect!)
  useEffect(() => {
    if (!isOpen) return;
    let rafId = 0;
    const buffer = new Float32Array(2048);
    const startTime = performance.now();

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
      const theme = LOOK_THEMES[look];
      const elapsed = (performance.now() - startTime) / 1000;
      const isDownbeat = beatStepRef.current % 4 === 0 && drumMachine.getIsRunning();

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, theme.bgTop);
      bg.addColorStop(1, theme.bgBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle beat pulse glow for Rave / Cyber looks
      if (isDownbeat && (look === 'rave' || look === 'cyber')) {
        ctx.fillStyle = `${theme.accent}18`;
        ctx.fillRect(0, 0, w, h);
      }

      // Cyber grid
      if (look === 'cyber') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 48) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += 48) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }
      }

      // Header branding
      ctx.fillStyle = theme.textColor;
      ctx.font = 'bold 28px Inter, sans-serif';
      ctx.fillText('MODEL-D WASM', 42, 68);

      ctx.fillStyle = theme.accent;
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillText(`${bpm} BPM // DUAL-SYNTH STUDIO`, 42, 98);

      // Slow horizontal pan across the 6 colour-coded synth rails (especially dramatic on 9:16 Shorts!)
      const synthWidth = 1120;
      const panTravel = Math.max(0, synthWidth - (w - 84));
      const panNorm = 0.5 - 0.5 * Math.cos(elapsed * 0.45);
      const panX = aspect === '9:16' ? 42 - panNorm * panTravel : (w - synthWidth) / 2;
      const railY = aspect === '9:16' ? 160 : 140;
      const railH = aspect === '9:16' ? 230 : 165;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(36, railY - 12, w - 72, railH + 24, 20);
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

        // Draw tactile knobs inside each rail
        for (let k = 0; k < r.knobs; k++) {
          const kx = curX + 44 + (k % 2) * 86;
          const ky = railY + 74 + Math.floor(k / 2) * 74;
          ctx.fillStyle = '#14171A';
          ctx.beginPath();
          ctx.arc(kx, ky, 22, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = theme.accent;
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

      // Live Oscilloscope Window
      const scopeY = aspect === '9:16' ? 450 : 345;
      const scopeH = aspect === '9:16' ? 320 : 185;
      ctx.fillStyle = '#0A0C10';
      ctx.beginPath();
      ctx.roundRect(42, scopeY, w - 84, scopeH, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();

      const analyser = synthEngine.getAnalyser();
      if (analyser) {
        analyser.getFloatTimeDomainData(buffer);
      } else {
        buffer.fill(0);
      }

      let triggerIdx = 0;
      for (let i = 1; i < buffer.length / 2; i++) {
        if (buffer[i - 1] < 0 && buffer[i] >= 0) {
          triggerIdx = i;
          break;
        }
      }

      ctx.save();
      ctx.strokeStyle = theme.scopeColor;
      ctx.lineWidth = 4;
      ctx.shadowColor = theme.scopeColor;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      const slice = 512;
      for (let i = 0; i < slice; i++) {
        const s = buffer[triggerIdx + i] ?? 0;
        const px = 54 + (i / (slice - 1)) * (w - 108);
        const py = scopeY + scopeH / 2 - s * (scopeH * 0.42);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Live Animated Keyboard Strip
      const kbY = aspect === '9:16' ? 810 : 550;
      const kbH = aspect === '9:16' ? 190 : 105;
      const whiteCount = 18;
      const kw = (w - 84) / whiteCount;
      const isBlack = [false, true, false, true, false, false, true, false, true, false, true, false];
      const baseMidi = 48;

      let wIdx = 0;
      for (let i = 0; i < 30; i++) {
        const midi = baseMidi + i;
        if (!isBlack[midi % 12]) {
          const active = activeNotesRef.current.includes(midi);
          ctx.fillStyle = active ? theme.accent : '#EDE8DC';
          ctx.fillRect(42 + wIdx * kw, kbY, kw - 2, kbH);
          wIdx++;
        }
      }
      wIdx = 0;
      for (let i = 0; i < 30; i++) {
        const midi = baseMidi + i;
        if (!isBlack[midi % 12]) {
          wIdx++;
        } else {
          const active = activeNotesRef.current.includes(midi);
          ctx.fillStyle = active ? theme.accent2 : '#181B20';
          ctx.fillRect(42 + wIdx * kw - kw * 0.32, kbY, kw * 0.64, kbH * 0.62);
        }
      }

      // Preset Badges & Creator Watermark Footer
      const footerY = aspect === '9:16' ? 1070 : 685;
      ctx.fillStyle = theme.textColor;
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.fillText(`S1: ${s1PresetName}`, 42, footerY);
      if (aspect === '9:16') {
        ctx.fillStyle = theme.accent2;
        ctx.fillText(`S2: ${s2PresetName}`, 42, footerY + 36);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.font = '600 18px Inter, sans-serif';
        ctx.fillText(
          handle.trim() ? `Patch by ${handle.trim()}  •  Play in browser` : 'Play this exact synth in your browser',
          42,
          h - 60
        );
      } else {
        ctx.fillStyle = theme.accent2;
        ctx.fillText(`S2: ${s2PresetName}`, 440, footerY);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, aspect, look, s1PresetName, s2PresetName, bpm, handle]);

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
      setError('Audio engine not ready yet—click POWER ON first.');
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
      };

      recorder.start(250);
      recorderRef.current = recorder;
      setElapsedSec(0);
      setIsRecording(true);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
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
                Video Look / Theme
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(LOOK_THEMES) as VideoLook[]).map((key) => {
                  const t = LOOK_THEMES[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isRecording}
                      onClick={() => setLook(key)}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                        look === key
                          ? 'bg-[#282D35] text-white ring-2 ring-amber-400'
                          : 'bg-[#14171A] text-[#9AA2AE] ring-1 ring-white/10 hover:text-white'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: t.accent }}
                      />
                      {t.name}
                    </button>
                  );
                })}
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
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111316] shadow-lg animate-pulse cursor-pointer"
                >
                  <Square className="h-4 w-4 fill-current" /> Stop ({elapsedSec}s)
                </button>
              )}

              <button
                type="button"
                onClick={onCopyShareLink}
                className="flex items-center gap-1.5 rounded-xl bg-[#252A30] px-3.5 py-2.5 text-xs font-bold text-[#E6E8EB] ring-1 ring-white/15 hover:bg-white/10 cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5" /> Copy Patch Link
              </button>
            </div>

            {recordedUrl && (
              <div className="rounded-xl bg-[#14171A] p-3 ring-1 ring-emerald-500/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300">
                    Clip Ready to Share!
                  </span>
                  <a
                    href={recordedUrl}
                    download={`model-d-${aspect === '9:16' ? 'short' : 'wide'}.${recordedExt}`}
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
  );
};
