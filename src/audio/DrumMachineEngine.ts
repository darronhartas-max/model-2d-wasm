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

export interface SeqStep {
  active: boolean;
  note: number; // MIDI 24..84
  accent: boolean;
  slide: boolean;
}

export const DEFAULT_SEQ_STEPS: SeqStep[] = [
  { active: true, note: 48, accent: true, slide: false },
  { active: false, note: 48, accent: false, slide: false },
  { active: true, note: 48, accent: false, slide: true },
  { active: true, note: 60, accent: true, slide: false },
  { active: false, note: 48, accent: false, slide: false },
  { active: true, note: 51, accent: false, slide: false },
  { active: true, note: 48, accent: false, slide: false },
  { active: false, note: 48, accent: false, slide: false },
  { active: true, note: 55, accent: true, slide: false },
  { active: false, note: 55, accent: false, slide: false },
  { active: true, note: 58, accent: false, slide: true },
  { active: true, note: 60, accent: true, slide: false },
  { active: false, note: 48, accent: false, slide: false },
  { active: true, note: 55, accent: false, slide: false },
  { active: true, note: 51, accent: false, slide: false },
  { active: true, note: 46, accent: false, slide: false },
];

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
  {
    id: 'classic-disco-70s',
    name: '70s Classic Disco',
    defaultBpm: 120,
    kick: [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
    ch:   [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 0, 1],
    oh:   [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0],
  },
  {
    id: 'french-touch-house',
    name: 'French Touch House',
    defaultBpm: 124,
    kick: [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 1, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
    ch:   [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0],
    oh:   [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0],
  },
  {
    id: 'italo-disco-pulse',
    name: 'Italo Disco Pulse',
    defaultBpm: 122,
    kick: [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1],
    ch:   [1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0],
    oh:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
  },
  {
    id: 'chicago-acid-jack',
    name: 'Chicago Acid Jack',
    defaultBpm: 126,
    kick: [2, 0, 0, 1, 2, 0, 0, 0, 2, 0, 1, 0, 2, 0, 0, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1, 0],
    ch:   [2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 2, 1],
    oh:   [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0],
  },
  {
    id: 'mainstage-edm',
    name: 'Mainstage Festival EDM',
    defaultBpm: 128,
    kick: [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 1, 2, 0, 1, 0],
    clap: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 2, 1],
    ch:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2],
    oh:   [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0],
  },
];

class DrumMachineEngine {
  private drumsEnabled = false;
  private seqEnabled = false;
  private isRunning = false;
  private bpm = 128;
  private swing = 62; // 50 = straight 16ths, 66 = triplet shuffle, 72 = full UKG swing
  private swingEnabled = false;
  private sidechainEnabled = false;
  private sidechainAmount = 0.65;
  private volume = 0.80;
  private pattern: DrumPattern = EDM_DRUM_PATTERNS[0];
  private seqSteps: SeqStep[] = DEFAULT_SEQ_STEPS.map((s) => ({ ...s }));
  private currentStep = 0;
  private nextStepTime = 0;
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeSeqNote: number | null = null;

  private stepListeners = new Set<
    (step: number, drumsOn: boolean, seqOn: boolean) => void
  >();

  public onStep(
    cb: (step: number, drumsOn: boolean, seqOn: boolean) => void
  ): () => void {
    this.stepListeners.add(cb);
    return () => this.stepListeners.delete(cb);
  }

  private emitStep(step: number) {
    this.stepListeners.forEach((cb) => cb(step, this.drumsEnabled, this.seqEnabled));
  }

  public getIsRunning() {
    return this.isRunning;
  }

  public getDrumsEnabled() {
    return this.drumsEnabled;
  }

  public getSeqEnabled() {
    return this.seqEnabled;
  }

  public getBpm() {
    return this.bpm;
  }

  public setBpm(bpm: number) {
    this.bpm = Math.max(80, Math.min(180, Math.round(bpm)));
  }

  public getSwing() {
    return this.swing;
  }

  public setSwing(swingPct: number) {
    this.swing = Math.max(50, Math.min(72, Math.round(swingPct)));
  }

  public getSwingEnabled() {
    return this.swingEnabled;
  }

  public setSwingEnabled(enabled: boolean) {
    this.swingEnabled = enabled;
  }

  public getSidechainEnabled() {
    return this.sidechainEnabled;
  }

  public setSidechainEnabled(enabled: boolean) {
    this.sidechainEnabled = enabled;
    if (!enabled) {
      synthEngine.resetSidechainPump();
    }
  }

  public getSidechainAmount() {
    return this.sidechainAmount;
  }

  public setSidechainAmount(amount: number) {
    this.sidechainAmount = Math.max(0, Math.min(1, amount));
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    const ctx = synthEngine.getAudioContext();
    if (this.masterGain && ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 2.4, ctx.currentTime, 0.015);
    }
  }

  public setPattern(pattern: DrumPattern) {
    this.pattern = pattern;
  }

  public setSeqSteps(steps: SeqStep[]) {
    this.seqSteps = steps;
  }

  private ensureAudioGraph(): AudioContext | null {
    const ctx = synthEngine.getAudioContext();
    if (!ctx) return null;

    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.volume * 2.4;

      // Headphone-safe brickwall peak limiter (-1.0 dBFS ceiling, zero clipping)
      const safetyLimiter = ctx.createDynamicsCompressor();
      safetyLimiter.threshold.value = -1.0;
      safetyLimiter.knee.value = 2;
      safetyLimiter.ratio.value = 20;
      safetyLimiter.attack.value = 0.001;
      safetyLimiter.release.value = 0.05;

      this.masterGain.connect(safetyLimiter);
      const mixBus = synthEngine.getMixBus();
      if (mixBus) {
        safetyLimiter.connect(mixBus);
      } else {
        safetyLimiter.connect(ctx.destination);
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

  public async setDrumsEnabled(enabled: boolean): Promise<void> {
    this.drumsEnabled = enabled;
    await this.syncClockState();
  }

  public async setSeqEnabled(enabled: boolean): Promise<void> {
    this.seqEnabled = enabled;
    if (!enabled && this.activeSeqNote !== null) {
      synthEngine.noteOff(this.activeSeqNote, 1);
      this.activeSeqNote = null;
    }
    await this.syncClockState();
  }

  // Backwards-compatible helpers
  public async start() {
    await this.setDrumsEnabled(true);
  }

  public stop() {
    void this.setDrumsEnabled(false);
  }

  private async syncClockState(): Promise<void> {
    const shouldRun = this.drumsEnabled || this.seqEnabled;

    if (!shouldRun) {
      this.isRunning = false;
      if (this.timerId !== null) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
      if (this.activeSeqNote !== null) {
        synthEngine.noteOff(this.activeSeqNote, 1);
        this.activeSeqNote = null;
      }
      synthEngine.resetSidechainPump();
      this.currentStep = 0;
      this.emitStep(0);
      return;
    }

    if (this.isRunning) {
      this.emitStep(this.currentStep);
      return;
    }

    await synthEngine.ensureResumed();
    const ctx = this.ensureAudioGraph();
    if (!ctx) return;

    this.isRunning = true;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.03;

    const lookaheadMs = 20;
    const scheduleAheadSec = 0.09;

    const scheduler = () => {
      if (!this.isRunning) return;
      const audioCtx = synthEngine.getAudioContext();
      if (!audioCtx) return;

      while (this.nextStepTime < audioCtx.currentTime + scheduleAheadSec) {
        const stepIdx = this.currentStep;
        const stepTime = this.nextStepTime;
        const secPer16th = 60 / this.bpm / 4;
        const pairDuration = secPer16th * 2;
        const swingRatio = (this.swingEnabled ? this.swing : 50) / 100;
        const stepDuration =
          stepIdx % 2 === 0 ? pairDuration * swingRatio : pairDuration * (1 - swingRatio);

        if (this.drumsEnabled) {
          this.scheduleDrumStep(audioCtx, stepIdx, stepTime);
        }
        if (this.seqEnabled) {
          this.scheduleSeqAudioStep(stepIdx, stepTime, stepDuration);
        }
        if (this.sidechainEnabled && this.sidechainAmount > 0) {
          const shouldPump = this.drumsEnabled
            ? Boolean(this.pattern.kick[stepIdx])
            : stepIdx % 4 === 0;
          if (shouldPump) {
            synthEngine.triggerSidechainPump(stepTime, 60 / this.bpm, this.sidechainAmount);
          }
        }

        const delayMs = Math.max(0, (stepTime - audioCtx.currentTime) * 1000);
        window.setTimeout(() => {
          if (!this.isRunning) return;
          this.emitStep(stepIdx);
        }, delayMs);

        this.nextStepTime += stepDuration;
        this.currentStep = (this.currentStep + 1) % 16;
      }
      this.timerId = window.setTimeout(scheduler, lookaheadMs);
    };

    scheduler();
  }

  private scheduleSeqAudioStep(stepIdx: number, stepTime: number, secPer16th: number) {
    const step = this.seqSteps[stepIdx];
    if (!step || !step.active) {
      if (this.activeSeqNote !== null) {
        synthEngine.scheduleSeqRest(stepTime, 1);
        this.activeSeqNote = null;
      }
      return;
    }

    const accentAmt = step.accent ? 1.0 : 0.0;
    const endTime = step.slide ? null : stepTime + secPer16th * 0.58;
    synthEngine.scheduleSeqStep(step.note, accentAmt, stepTime, endTime, 1);
    this.activeSeqNote = step.slide ? step.note : null;
  }

  private scheduleDrumStep(ctx: AudioContext, step: number, time: number) {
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

    // Clean, tight club kick: fast sweep to 52Hz (no flabby 28Hz sub-rumble or distortion)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(52, time + 0.028);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.125);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level * 0.85, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.135);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.15);

    // Crisp 909 beater transient click so kick cuts cleanly without distortion
    if (this.noiseBuffer) {
      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800;
      bp.Q.value = 1.2;
      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(level * 0.35, time);
      clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.01);

      clickSrc.connect(bp);
      bp.connect(clickGain);
      clickGain.connect(this.masterGain);
      clickSrc.start(time);
      clickSrc.stop(time + 0.015);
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
      const decay = idx === 2 ? 0.17 : 0.022;
      gain.gain.setValueAtTime(level * 1.45, t);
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
    const dur = open ? 0.21 : 0.05;
    gain.gain.setValueAtTime(level * 1.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);

    src.start(time);
    src.stop(time + dur + 0.01);
  }
}

export const drumMachine = new DrumMachineEngine();
