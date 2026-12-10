import {
  FaustCompiler,
  FaustMonoAudioWorkletNode,
  FaustMonoDspGenerator,
  LibFaust,
  instantiateFaustModuleFromFile,
} from '@grame/faustwasm';
import dspCode from '../dsp/minimoog.dsp?raw';
import {
  DEFAULT_SYNTH_PARAMS,
  FAUST_PARAM_PATHS,
  FAUST_RUNTIME_PATHS,
  SynthParamKey,
  SynthParams,
} from '../types/synth';

export type EngineStatus = 'idle' | 'initializing' | 'ready' | 'error';

export class FaustSynthEngine {
  private ctx: AudioContext | null = null;
  private workletNode: FaustMonoAudioWorkletNode | null = null;
  private analyser: AnalyserNode | null = null;
  private status: EngineStatus = 'idle';
  private initPromise: Promise<void> | null = null;
  private heldNotes: number[] = [];
  private currentParams: SynthParams = { ...DEFAULT_SYNTH_PARAMS };
  private statusListeners = new Set<(status: EngineStatus, error?: string) => void>();
  private activeNoteListeners = new Set<(notes: number[]) => void>();

  public getStatus(): EngineStatus {
    return this.status;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public getHeldNotes(): number[] {
    return [...this.heldNotes];
  }

  public onStatusChange(cb: (status: EngineStatus, error?: string) => void): () => void {
    this.statusListeners.add(cb);
    return () => this.statusListeners.delete(cb);
  }

  public onActiveNotesChange(cb: (notes: number[]) => void): () => void {
    this.activeNoteListeners.add(cb);
    return () => this.activeNoteListeners.delete(cb);
  }

  private emitStatus(status: EngineStatus, error?: string) {
    this.status = status;
    this.statusListeners.forEach((cb) => cb(status, error));
  }

  private emitActiveNotes() {
    const snapshot = [...this.heldNotes];
    this.activeNoteListeners.forEach((cb) => cb(snapshot));
  }

  public async init(): Promise<void> {
    if (this.status === 'ready') {
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      return;
    }
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        this.emitStatus('initializing');
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtx({ latencyHint: 'interactive' });
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume();
        }

        const faustModule = await instantiateFaustModuleFromFile(
          '/libfaust-wasm/libfaust-wasm.js',
          '/libfaust-wasm/libfaust-wasm.data',
          '/libfaust-wasm/libfaust-wasm.wasm'
        );
        const libFaust = new LibFaust(faustModule);
        const compiler = new FaustCompiler(libFaust);
        const generator = new FaustMonoDspGenerator();

        const compiled = await generator.compile(compiler, 'ModelD', dspCode, '-I libraries/');
        if (!compiled) {
          throw new Error('Failed to compile Faust DSP engine.');
        }

        const node = await generator.createNode(this.ctx, 'ModelD');
        if (!node) {
          throw new Error('Failed to create Faust AudioWorkletNode.');
        }

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 2048;
        this.analyser.smoothingTimeConstant = 0.78;

        node.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
        this.workletNode = node;

        // Apply initial parameters immediately
        this.applyParams(this.currentParams, true);
        this.emitStatus('ready');
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        this.emitStatus('error', message);
        this.initPromise = null;
        throw err;
      }
    })();

    return this.initPromise;
  }

  public async ensureResumed(): Promise<void> {
    if (this.status === 'idle') {
      await this.init();
    } else if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  /**
   * Smoothly updates a Faust AudioWorklet parameter using AudioParam.setTargetAtTime
   * so UI dragging never causes zipper noise or clicks.
   */
  private setFaustPathValue(path: string, value: number, immediate = false, timeConstant = 0.015) {
    if (!this.workletNode || !this.ctx) return;

    const param = this.workletNode.parameters?.get(path);
    if (param) {
      const now = this.ctx.currentTime;
      if (immediate) {
        param.setValueAtTime(value, now);
        this.workletNode.setParamValue(path, value);
      } else {
        param.setTargetAtTime(value, now, timeConstant);
      }
    } else {
      this.workletNode.setParamValue(path, value);
    }
  }

  public setParam<K extends SynthParamKey>(key: K, value: number, immediate = false) {
    this.currentParams[key] = value;
    const path = FAUST_PARAM_PATHS[key];
    // Stepped / switch parameters should snap immediately
    const isStepped =
      key === 'duophonic' ||
      key === 'legato' ||
      key === 'lfoWave' ||
      key === 'osc1Wave' ||
      key === 'osc1Range' ||
      key === 'osc2Wave' ||
      key === 'osc2Range' ||
      key === 'noiseType' ||
      key === 'keyTrack' ||
      key === 'filterMode';
    this.setFaustPathValue(path, value, immediate || isStepped, 0.012);
  }

  public applyParams(params: SynthParams, immediate = false) {
    this.currentParams = { ...params };
    (Object.keys(params) as SynthParamKey[]).forEach((key) => {
      this.setParam(key, params[key], immediate);
    });
  }

  public async noteOn(midi: number, accentAmount = 0) {
    // Update heldNotes synchronously so a quick release during async WASM init cancels cleanly
    this.heldNotes = this.heldNotes.filter((n) => n !== midi);
    this.heldNotes.push(midi);
    this.emitActiveNotes();
    await this.ensureResumed();
    this.setFaustPathValue(FAUST_RUNTIME_PATHS.accent, Math.max(0, Math.min(1, accentAmount)), true);
    this.updateVoiceAllocation();
  }

  public noteOff(midi: number) {
    const before = this.heldNotes.length;
    this.heldNotes = this.heldNotes.filter((n) => n !== midi);
    if (this.heldNotes.length !== before) {
      this.updateVoiceAllocation();
      this.emitActiveNotes();
    }
  }

  public panic() {
    this.heldNotes = [];
    this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate1, 0, true);
    this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate2, 0, true);
    this.emitActiveNotes();
  }

  private updateVoiceAllocation() {
    if (!this.workletNode) return;
    const isDuo = this.currentParams.duophonic > 0.5;
    const count = this.heldNotes.length;

    if (count === 0) {
      this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate1, 0, true);
      this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate2, 0, true);
      return;
    }

    if (!isDuo) {
      const lastNote = this.heldNotes[count - 1];
      this.setFaustPathValue(FAUST_RUNTIME_PATHS.note1, lastNote, true);
      this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate1, 1, true);
      this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate2, 0, true);
    } else {
      if (count === 1) {
        const note = this.heldNotes[0];
        this.setFaustPathValue(FAUST_RUNTIME_PATHS.note1, note, true);
        this.setFaustPathValue(FAUST_RUNTIME_PATHS.note2, note, true);
        this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate1, 1, true);
        this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate2, 0, true);
      } else {
        const firstNote = this.heldNotes[0];
        const lastNote = this.heldNotes[count - 1];
        this.setFaustPathValue(FAUST_RUNTIME_PATHS.note1, firstNote, true);
        this.setFaustPathValue(FAUST_RUNTIME_PATHS.note2, lastNote, true);
        this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate1, 1, true);
        this.setFaustPathValue(FAUST_RUNTIME_PATHS.gate2, 1, true);
      }
    }
  }

  public setPitchBend(semitones: number) {
    this.setFaustPathValue(FAUST_RUNTIME_PATHS.pitchBend, semitones, false, 0.008);
  }

  public setModWheel(amount: number) {
    this.setFaustPathValue(FAUST_RUNTIME_PATHS.modWheel, amount, false, 0.01);
  }
}

export const synthEngine = new FaustSynthEngine();
