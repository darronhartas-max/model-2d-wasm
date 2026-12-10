import { synthEngine } from './FaustSynthEngine';

export interface DrumPattern {
  id: string;
  name: string;
  defaultBpm: number;
  // 16-step arrays (0 = off, 1 = normal, 2 = accent)
  kick: number[];
  clap: number[];
  ch: number[];
  oh: number[];
}

export const EDM_DRUM_PATTERNS: DrumPattern[] = [
  {
    id: 'techno-909',
    name: '909 Warehouse Techno',
    defaultBpm: 128,
    kick: [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
    ch:   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 2],
    oh:   [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0],
  },
  {
    id: 'house-club',
    name: 'Classic Club House',
    defaultBpm: 124,
    kick: [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
    ch:   [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0],
    oh:   [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0],
  },
  {
    id: 'electro-808',
    name: 'Detroit Electro 808',
    defaultBpm: 130,
    kick: [2, 0, 0, 1, 0, 0, 2, 0, 0, 0, 1, 0, 0, 1, 0, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
    ch:   [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1],
    oh:   [0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 1, 0],
  },
  {
    id: 'acid-break',
    name: '90s Rave Breakbeat',
    defaultBpm: 136,
    kick: [2, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 1, 0, 1, 0, 0, 2, 0, 0, 1],
    ch:   [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
    oh:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0],
  },
  {
    id: 'minimal-sub',
    name: 'Peak-Time Minimal',
    defaultBpm: 132,
    kick: [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 1, 0],
    clap: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    ch:   [0, 0, 2, 0, 0, 1, 2, 0, 0, 0, 2, 0, 0, 1, 2, 1],
    oh:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
];

class DrumMachineEngine {
  private isRunning = false;
  private bpm = 128;
  private volume = 0.72;
  private pattern: DrumPattern = EDM_DRUM_PATTERNS[0];
  private currentStep = 0;
  private nextStepTime = 0;
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private stepListeners = new Set<(step: number, running: boolean) => void>();

  public onStep(cb: (step: number, running: boolean) => void): () => void {
    this.stepListeners.add(cb);
    return () => this.stepListeners.delete(cb);
  }

  private emitStep(step: number, running: boolean) {
    this.stepListeners.forEach((cb) => cb(step, running));
  }

  public getIsRunning() {
    return this.isRunning;
  }

  public getBpm() {
    return this.bpm;
  }

  public setBpm(bpm: number) {
    this.bpm = Math.max(80, Math.min(180, Math.round(bpm)));
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    const ctx = synthEngine.getAudioContext();
    if (this.masterGain && ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 2.2, ctx.currentTime, 0.015);
    }
  }

  public setPattern(pattern: DrumPattern) {
    this.pattern = pattern;
  }

  private ensureAudioGraph(): AudioContext | null {
    const ctx = synthEngine.getAudioContext();
    if (!ctx) return null;

    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.volume * 2.2;

      // Warm analog bus soft-clipper (prevents digital clipping without compressor ducking)
      const busClipper = ctx.createWaveShaper();
      const curve = new Float32Array(512);
      for (let i = 0; i < 512; i++) {
        const x = (i * 2) / 512 - 1;
        curve[i] = Math.tanh(x * 1.45) * 0.92;
      }
      busClipper.curve = curve;

      this.masterGain.connect(busClipper);
      const analyser = synthEngine.getAnalyser();
      if (analyser) {
        busClipper.connect(analyser);
      } else {
        busClipper.connect(ctx.destination);
      }
    }

    if (!this.noiseBuffer) {
      const len = ctx.sampleRate * 0.5;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    return ctx;
  }

  public async start(): Promise<void> {
    if (this.isRunning) return;
    await synthEngine.ensureResumed();
    const ctx = this.ensureAudioGraph();
    if (!ctx) return;

    this.isRunning = true;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.03;

    const lookaheadMs = 25;
    const scheduleAheadSec = 0.11;

    const scheduler = () => {
      if (!this.isRunning) return;
      const audioCtx = synthEngine.getAudioContext();
      if (!audioCtx) return;

      while (this.nextStepTime < audioCtx.currentTime + scheduleAheadSec) {
        this.scheduleStep(audioCtx, this.currentStep, this.nextStepTime);
        const stepForUi = this.currentStep;
        const delayMs = Math.max(0, (this.nextStepTime - audioCtx.currentTime) * 1000);
        window.setTimeout(() => {
          if (this.isRunning) this.emitStep(stepForUi, true);
        }, delayMs);

        const secPer16th = 60 / this.bpm / 4;
        this.nextStepTime += secPer16th;
        this.currentStep = (this.currentStep + 1) % 16;
      }
      this.timerId = window.setTimeout(scheduler, lookaheadMs);
    };

    scheduler();
  }

  public stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.currentStep = 0;
    this.emitStep(0, false);
  }

  private scheduleStep(ctx: AudioContext, step: number, time: number) {
    if (this.pattern.kick[step]) {
      this.triggerKick(ctx, time, this.pattern.kick[step] === 2 ? 1.0 : 0.72);
    }
    if (this.pattern.clap[step]) {
      this.triggerClap(ctx, time, this.pattern.clap[step] === 2 ? 0.8 : 0.45);
    }
    if (this.pattern.ch[step]) {
      this.triggerHat(ctx, time, false, this.pattern.ch[step] === 2 ? 0.52 : 0.28);
    }
    if (this.pattern.oh[step]) {
      this.triggerHat(ctx, time, true, this.pattern.oh[step] === 2 ? 0.55 : 0.35);
    }
  }

  private triggerKick(ctx: AudioContext, time: number, level: number) {
    if (!this.masterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const shaper = ctx.createWaveShaper();

    // Subtle analog punch saturation curve
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      curve[i] = Math.tanh(x * 2.0);
    }
    shaper.curve = curve;

    // Fast non-tonal 909-style pitch drop so kick hits hard without clashing with bass notes
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.022);
    osc.frequency.exponentialRampToValueAtTime(28, time + 0.095);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level * 1.0, time + 0.002);
    // Hold punchy body for 40ms before tight exponential decay (high perceived RMS without tonal ring)
    gain.gain.setValueAtTime(level * 0.92, time + 0.042);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.165);

    osc.connect(shaper);
    shaper.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.17);

    // Subtle 909 beater transient click (filtered noise) for crispness in any key
    if (this.noiseBuffer) {
      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1100;
      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(level * 0.45, time);
      clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.014);

      clickSrc.connect(lp);
      lp.connect(clickGain);
      clickGain.connect(this.masterGain);
      clickSrc.start(time);
      clickSrc.stop(time + 0.02);
    }
  }

  private triggerClap(ctx: AudioContext, time: number, level: number) {
    if (!this.masterGain || !this.noiseBuffer) return;

    // 909-style multi-burst bandpass noise clap
    [0, 0.011, 0.022].forEach((offset, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1350;
      bp.Q.value = 1.4;

      const gain = ctx.createGain();
      const t = time + offset;
      const decay = idx === 2 ? 0.18 : 0.024;
      gain.gain.setValueAtTime(level * 1.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + decay);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.masterGain!);

      src.start(t);
      src.stop(t + decay + 0.02);
    });
  }

  private triggerHat(ctx: AudioContext, time: number, open: boolean, level: number) {
    if (!this.masterGain || !this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = open ? 6800 : 8200;

    const gain = ctx.createGain();
    const dur = open ? 0.22 : 0.055;
    gain.gain.setValueAtTime(level * 1.05, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);

    src.start(time);
    src.stop(time + dur + 0.01);
  }
}

export const drumMachine = new DrumMachineEngine();
