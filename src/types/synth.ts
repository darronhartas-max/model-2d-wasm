export type SynthCategory = 'Bass' | 'Lead' | 'Brass' | 'Synth' | 'FX';

export interface SynthParams {
  // Voice
  duophonic: number; // 0 | 1
  glide: number; // 0..1.5 seconds
  legato: number; // 0 | 1

  // LFO
  lfoWave: number; // 0=Tri, 1=Square, 2=S&H
  lfoRate: number; // 0.1..30 Hz
  lfoPitchAmt: number; // 0..1
  lfoFilterAmt: number; // 0..1
  lfoKeyReset: number; // 0 | 1 (Retrigger LFO phase on note-on)

  // Oscillator 1
  osc1Wave: number; // 0=Saw, 1=Pulse, 2=Tri, 3=Sine
  osc1Range: number; // -2 (32'), -1 (16'), 0 (8'), 1 (4'), 2 (2')
  osc1Tune: number; // -7..+7 semitones
  osc1PW: number; // 0.05..0.95

  // Oscillator 2
  osc2Wave: number; // 0..3
  osc2Range: number; // -2..2
  osc2Tune: number; // -7..+7 semitones
  osc2PW: number; // 0.05..0.95
  oscSync: number; // 0 | 1 (Hard Sync Osc 2 -> Osc 1)

  // Noise
  noiseType: number; // 0=White, 1=Pink

  // Mixer
  osc1Level: number; // 0..1
  osc2Level: number; // 0..1
  subLevel: number; // 0..1
  noiseLevel: number; // 0..1

  // Ladder Filter
  cutoff: number; // 20..20000 Hz
  resonance: number; // 0..1
  filterContour: number; // -1..1
  keyTrack: number; // 0 | 0.5 | 1
  filterMode: number; // 0=24dB Moog, 1=18dB 303 Diode
  postDrive: number; // 0..1 (Post-Filter Fuzz/Drive)
  velFilterAmt: number; // 0..1 (MIDI Velocity -> Filter Contour)

  // Envelopes
  filterA: number; // 0.001..5 s
  filterD: number; // 0.005..5 s
  filterS: number; // 0..1
  filterR: number; // 0.005..5 s
  ampA: number; // 0.001..5 s
  ampD: number; // 0.005..5 s
  ampS: number; // 0..1
  ampR: number; // 0.005..5 s
  velAmpAmt: number; // 0..1 (MIDI Velocity -> Amp)

  // Effects & Master
  delayTime: number; // 0.02..1.2 s
  delayFeedback: number; // 0..0.9
  delayTone: number; // 400..12000 Hz
  delayMix: number; // 0..1
  reverbDecay: number; // 0.1..1.0
  reverbMix: number; // 0..1
  chorusOn: number; // 0 | 1 (Stereo BBD Chorus)
  ottAmount: number; // 0..1 (3-Band OTT Multiband Compression)
  masterVol: number; // 0..1
}

export type SynthParamKey = keyof SynthParams;

export const FAUST_PARAM_PATHS: Record<SynthParamKey, string> = {
  duophonic: '/Synth/Voice/duophonic',
  glide: '/Synth/Voice/glide',
  legato: '/Synth/Voice/legato',

  lfoWave: '/Synth/LFO/lfoWave',
  lfoRate: '/Synth/LFO/lfoRate',
  lfoPitchAmt: '/Synth/LFO/lfoPitchAmt',
  lfoFilterAmt: '/Synth/LFO/lfoFilterAmt',
  lfoKeyReset: '/Synth/LFO/lfoKeyReset',

  osc1Wave: '/Synth/Osc1/osc1Wave',
  osc1Range: '/Synth/Osc1/osc1Range',
  osc1Tune: '/Synth/Osc1/osc1Tune',
  osc1PW: '/Synth/Osc1/osc1PW',

  osc2Wave: '/Synth/Osc2/osc2Wave',
  osc2Range: '/Synth/Osc2/osc2Range',
  osc2Tune: '/Synth/Osc2/osc2Tune',
  osc2PW: '/Synth/Osc2/osc2PW',
  oscSync: '/Synth/Osc2/oscSync',

  noiseType: '/Synth/Osc/noiseType',

  osc1Level: '/Synth/Mixer/osc1Level',
  osc2Level: '/Synth/Mixer/osc2Level',
  subLevel: '/Synth/Mixer/subLevel',
  noiseLevel: '/Synth/Mixer/noiseLevel',

  cutoff: '/Synth/Filter/cutoff',
  resonance: '/Synth/Filter/resonance',
  filterContour: '/Synth/Filter/filterContour',
  keyTrack: '/Synth/Filter/keyTrack',
  filterMode: '/Synth/Filter/filterMode',
  postDrive: '/Synth/Filter/postDrive',
  velFilterAmt: '/Synth/Filter/velFilterAmt',

  filterA: '/Synth/Env/filterA',
  filterD: '/Synth/Env/filterD',
  filterS: '/Synth/Env/filterS',
  filterR: '/Synth/Env/filterR',
  ampA: '/Synth/Env/ampA',
  ampD: '/Synth/Env/ampD',
  ampS: '/Synth/Env/ampS',
  ampR: '/Synth/Env/ampR',
  velAmpAmt: '/Synth/Env/velAmpAmt',

  delayTime: '/Synth/FX/delayTime',
  delayFeedback: '/Synth/FX/delayFeedback',
  delayTone: '/Synth/FX/delayTone',
  delayMix: '/Synth/FX/delayMix',
  reverbDecay: '/Synth/FX/reverbDecay',
  reverbMix: '/Synth/FX/reverbMix',
  chorusOn: '/Synth/FX/chorusOn',
  ottAmount: '/Synth/FX/ottAmount',
  masterVol: '/Synth/Master/masterVol',
};

export const FAUST_RUNTIME_PATHS = {
  note1: '/Synth/Voice/note1',
  gate1: '/Synth/Voice/gate1',
  note2: '/Synth/Voice/note2',
  gate2: '/Synth/Voice/gate2',
  pitchBend: '/Synth/Voice/pitchBend',
  modWheel: '/Synth/Voice/modWheel',
  accent: '/Synth/Voice/accent',
  velocity: '/Synth/Voice/velocity',
} as const;

export const DEFAULT_SYNTH_PARAMS: SynthParams = {
  duophonic: 0,
  glide: 0.0,
  legato: 0,

  lfoWave: 0,
  lfoRate: 4.5,
  lfoPitchAmt: 0.0,
  lfoFilterAmt: 0.0,
  lfoKeyReset: 0,

  osc1Wave: 0,
  osc1Range: 0,
  osc1Tune: 0.0,
  osc1PW: 0.5,

  osc2Wave: 0,
  osc2Range: 0,
  osc2Tune: 0.08,
  osc2PW: 0.5,
  oscSync: 0,

  noiseType: 0,

  osc1Level: 0.85,
  osc2Level: 0.70,
  subLevel: 0.35,
  noiseLevel: 0.0,

  cutoff: 1400,
  resonance: 0.25,
  filterContour: 0.45,
  keyTrack: 0.5,
  filterMode: 0,
  postDrive: 0.0,
  velFilterAmt: 0.35,

  filterA: 0.01,
  filterD: 0.35,
  filterS: 0.30,
  filterR: 0.25,
  ampA: 0.005,
  ampD: 0.30,
  ampS: 0.75,
  ampR: 0.20,
  velAmpAmt: 0.35,

  delayTime: 0.34,
  delayFeedback: 0.32,
  delayTone: 3200,
  delayMix: 0.0,
  reverbDecay: 0.45,
  reverbMix: 0.18,
  chorusOn: 0,
  ottAmount: 0.0,
  masterVol: 0.78,
};

export interface AuditionNote {
  note: number;
  durationMs: number;
  delayMs: number;
  glide?: boolean;
  accent?: boolean;
}

export interface SynthPreset {
  id: string;
  name: string;
  category: SynthCategory;
  description: string;
  params: SynthParams;
  auditionPattern?: AuditionNote[];
  auditionLengthMs?: number;
}

export interface CommunityPatch {
  id: string;
  name: string;
  author: string;
  category: SynthCategory;
  params: SynthParams;
  votes: number;
  createdAt: string;
  description?: string;
  parentPatchId?: string;
  parentPatchName?: string;
  parentAuthor?: string;
}
