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
export type SynthId = 1 | 2;

interface VoiceSlot {
  node: FaustMonoAudioWorkletNode | null;
  heldNotes: number[];
  params: SynthParams;
}

export class FaustSynthEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private synthBus: GainNode | null = null;
  private mixBus: GainNode | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private mediaDest: MediaStreamAudioDestinationNode | null = null;
  private status: EngineStatus = 'idle';
  private initPromise: Promise<void> | null = null;
  private activeSynthId: SynthId = 1;

  private slots: Record<SynthId, VoiceSlot> = {
    1: { node: null, heldNotes: [], params: { ...DEFAULT_SYNTH_PARAMS } },
    2: { node: null, heldNotes: [], params: { ...DEFAULT_SYNTH_PARAMS } },
  };

  private statusListeners = new Set<(status: EngineStatus, error?: string) => void>();
  private activeNoteListeners = new Set<(notes: number[]) => void>();

  public getStatus(): EngineStatus {
    return this.status;
  }

  public getActiveSynthId(): SynthId {
    return this.activeSynthId;
  }

  public setActiveSynthId(id: SynthId) {
    this.activeSynthId = id;
    this.emitActiveNotes();
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getMixBus(): AudioNode | null {
    return this.mixBus ?? this.analyser;
  }

  public getRecordingStream(): MediaStream | null {
    if (!this.ctx || !this.masterLimiter) return null;
    if (!this.mediaDest) {
      this.mediaDest = this.ctx.createMediaStreamDestination();
      this.masterLimiter.connect(this.mediaDest);
    }
    return this.mediaDest.stream;
  }

  public triggerSidechainPump(time: number, durationSec: number, depth: number) {
    if (!this.synthBus || !this.ctx) return;
    const clampedDepth = Math.max(0, Math.min(1, depth));
    if (clampedDepth <= 0.001) return;

    const duckFloor = Math.max(0.06, 1 - clampedDepth * 0.88);
    const recoveryEnd = time + Math.max(0.08, durationSec * 0.78);
    const g = this.synthBus.gain;

    g.cancelScheduledValues(time);
    g.setTargetAtTime(duckFloor, time, 0.002);
    g.setValueAtTime(duckFloor, time + 0.008);
    g.exponentialRampToValueAtTime(1.0, recoveryEnd);
  }

  public resetSidechainPump() {
    if (!this.synthBus || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.synthBus.gain.cancelScheduledValues(now);
    this.synthBus.gain.setTargetAtTime(1.0, now, 0.015);
  }

  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public getHeldNotes(id: SynthId = this.activeSynthId): number[] {
    return [...this.slots[id].heldNotes];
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
    const combined = Array.from(
      new Set([...this.slots[1].heldNotes, ...this.slots[2].heldNotes])
    );
    this.activeNoteListeners.forEach((cb) => cb(combined));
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
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

        // Instantiate two independent Faust AudioWorkletNodes (Synth 1 + Synth 2)
        const node1 = await generator.createNode(this.ctx, 'ModelD_S1');
        const node2 = await generator.createNode(this.ctx, 'ModelD_S2');
        if (!node1 || !node2) {
          throw new Error('Failed to create Faust AudioWorkletNodes.');
        }

        this.synthBus = this.ctx.createGain();
        this.synthBus.gain.value = 1.0;

        this.mixBus = this.ctx.createGain();
        this.mixBus.gain.value = 1.0;

        // Master Safety Limiter (-1.0 dBFS brickwall ceiling across Synth 1 + Synth 2 + Drums)
        this.masterLimiter = this.ctx.createDynamicsCompressor();
        this.masterLimiter.threshold.value = -1.0;
        this.masterLimiter.knee.value = 1.5;
        this.masterLimiter.ratio.value = 20;
        this.masterLimiter.attack.value = 0.001;
        this.masterLimiter.release.value = 0.06;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 2048;
        this.analyser.smoothingTimeConstant = 0.78;

        node1.connect(this.synthBus);
        node2.connect(this.synthBus);
        this.synthBus.connect(this.mixBus);
        this.mixBus.connect(this.masterLimiter);
        this.masterLimiter.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);

        this.slots[1].node = node1;
        this.slots[2].node = node2;

        // Apply initial parameters for both synths
        this.applyParams(this.slots[1].params, true, 1);
        this.applyParams(this.slots[2].params, true, 2);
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

  private setFaustPathValue(
    slotId: SynthId,
    path: string,
    value: number,
    immediate = false,
    timeConstant = 0.015
  ) {
    const node = this.slots[slotId].node;
    if (!node || !this.ctx) return;

    const param = node.parameters?.get(path);
    if (param) {
      const now = this.ctx.currentTime;
      if (immediate) {
        param.setValueAtTime(value, now);
        node.setParamValue(path, value);
      } else {
        param.setTargetAtTime(value, now, timeConstant);
      }
    } else {
      node.setParamValue(path, value);
    }
  }

  public setParam<K extends SynthParamKey>(
    key: K,
    value: number,
    immediate = false,
    slotId: SynthId = this.activeSynthId
  ) {
    this.slots[slotId].params[key] = value;
    const path = FAUST_PARAM_PATHS[key];
    const isStepped =
      key === 'duophonic' ||
      key === 'legato' ||
      key === 'lfoWave' ||
      key === 'lfoKeyReset' ||
      key === 'osc1Wave' ||
      key === 'osc1Range' ||
      key === 'osc2Wave' ||
      key === 'osc2Range' ||
      key === 'oscSync' ||
      key === 'noiseType' ||
      key === 'keyTrack' ||
      key === 'filterMode' ||
      key === 'chorusOn';
    this.setFaustPathValue(slotId, path, value, immediate || isStepped, 0.012);
  }

  public applyParams(
    params: SynthParams,
    immediate = false,
    slotId: SynthId = this.activeSynthId
  ) {
    this.slots[slotId].params = { ...params };
    (Object.keys(params) as SynthParamKey[]).forEach((key) => {
      this.setParam(key, params[key], immediate, slotId);
    });
  }

  public async noteOn(
    midi: number,
    accentAmount = 0,
    slotId: SynthId = this.activeSynthId,
    velocity = 1.0
  ) {
    const slot = this.slots[slotId];
    slot.heldNotes = slot.heldNotes.filter((n) => n !== midi);
    slot.heldNotes.push(midi);
    this.emitActiveNotes();
    await this.ensureResumed();
    this.setFaustPathValue(
      slotId,
      FAUST_RUNTIME_PATHS.accent,
      Math.max(0, Math.min(1, accentAmount)),
      true
    );
    this.setFaustPathValue(
      slotId,
      FAUST_RUNTIME_PATHS.velocity,
      Math.max(0, Math.min(1, velocity)),
      true
    );
    this.updateVoiceAllocation(slotId);
  }

  public noteOff(midi: number, slotId: SynthId = this.activeSynthId) {
    const slot = this.slots[slotId];
    const before = slot.heldNotes.length;
    slot.heldNotes = slot.heldNotes.filter((n) => n !== midi);
    if (slot.heldNotes.length !== before) {
      this.updateVoiceAllocation(slotId);
      this.emitActiveNotes();
    }
  }

  public panic(slotId?: SynthId) {
    const ids: SynthId[] = slotId ? [slotId] : [1, 2];
    ids.forEach((id) => {
      this.slots[id].heldNotes = [];
      this.setFaustPathValue(id, FAUST_RUNTIME_PATHS.gate1, 0, true);
      this.setFaustPathValue(id, FAUST_RUNTIME_PATHS.gate2, 0, true);
    });
    this.emitActiveNotes();
  }

  private updateVoiceAllocation(slotId: SynthId) {
    const slot = this.slots[slotId];
    if (!slot.node) return;
    const isDuo = slot.params.duophonic > 0.5;
    const count = slot.heldNotes.length;

    if (count === 0) {
      this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.gate1, 0, true);
      this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.gate2, 0, true);
      return;
    }

    if (!isDuo) {
      const lastNote = slot.heldNotes[count - 1];
      this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.note1, lastNote, true);
      this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.gate1, 1, true);
      this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.gate2, 0, true);
    } else {
      if (count === 1) {
        const note = slot.heldNotes[0];
        this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.note1, note, true);
        this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.note2, note, true);
        this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.gate1, 1, true);
        this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.gate2, 0, true);
      } else {
        const firstNote = slot.heldNotes[0];
        const lastNote = slot.heldNotes[count - 1];
        this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.note1, firstNote, true);
        this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.note2, lastNote, true);
        this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.gate1, 1, true);
        this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.gate2, 1, true);
      }
    }
  }

  public setPitchBend(semitones: number, slotId: SynthId = this.activeSynthId) {
    this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.pitchBend, semitones, false, 0.008);
  }

  public setModWheel(amount: number, slotId: SynthId = this.activeSynthId) {
    this.setFaustPathValue(slotId, FAUST_RUNTIME_PATHS.modWheel, amount, false, 0.01);
  }

  /**
   * Sample-accurate AudioParam scheduling for the 16-Step Sequencer on Synth 1,
   * locking Synth 1 to the exact same AudioContext.currentTime clock as the Drums
   * so MediaRecorder / Canvas rendering never causes timing drift.
   */
  public scheduleSeqStep(
    note: number,
    accentAmount: number,
    startTime: number,
    endTime: number | null,
    slotId: SynthId = 1
  ) {
    const node = this.slots[slotId].node;
    if (!node) return;

    const pNote = node.parameters?.get(FAUST_RUNTIME_PATHS.note1);
    const pGate = node.parameters?.get(FAUST_RUNTIME_PATHS.gate1);
    const pGate2 = node.parameters?.get(FAUST_RUNTIME_PATHS.gate2);
    const pAccent = node.parameters?.get(FAUST_RUNTIME_PATHS.accent);

    if (pNote && pGate) {
      pNote.setValueAtTime(note, startTime);
      pAccent?.setValueAtTime(Math.max(0, Math.min(1, accentAmount)), startTime);
      pGate.setValueAtTime(1, startTime);
      pGate2?.setValueAtTime(0, startTime);
      if (endTime !== null) {
        pGate.setValueAtTime(0, endTime);
      }
    }
  }

  public scheduleSeqRest(atTime: number, slotId: SynthId = 1) {
    const node = this.slots[slotId].node;
    if (!node) return;
    const pGate = node.parameters?.get(FAUST_RUNTIME_PATHS.gate1);
    const pGate2 = node.parameters?.get(FAUST_RUNTIME_PATHS.gate2);
    pGate?.setValueAtTime(0, atTime);
    pGate2?.setValueAtTime(0, atTime);
  }
}

export const synthEngine = new FaustSynthEngine();
