import { SynthParamKey } from '../types/synth';

export interface LearnTooltipInfo {
  title: string;
  description: string;
}

export type LearnTooltipKey =
  | SynthParamKey
  | 'pitchBend'
  | 'modWheel'
  | 'oscilloscope'
  | 'filterDisplay'
  | 'lfoBpmSync'
  | 'delayBpmSync'
  | 'synthChannel'
  | 'presetsRiff'
  | 'grooveDrums'
  | 'grooveBpm'
  | 'grooveSwing'
  | 'groovePump'
  | 'grooveSeq'
  | 'seqPatterns'
  | 'seqSteps'
  | 'seqPreset'
  | 'seqSave'
  | 'seqOctave'
  | 'seqHarmonic'
  | 'seqRand'
  | 'seqClear'
  | 'seqNote'
  | 'seqGate'
  | 'seqAccent'
  | 'seqSlide'
  | 'octaveShift';

export const LEARN_TOOLTIPS: Record<LearnTooltipKey, LearnTooltipInfo> = {
  duophonic: {
    title: 'Mono / Duo Mode',
    description: 'Mono plays one note at a time for classic bass and leads. Duo splits Osc 1 and Osc 2 to play two-note intervals simultaneously.',
  },
  glide: {
    title: 'Glide (Portamento)',
    description: 'Controls how long it takes for pitch to slide smoothly from one note to the next - essential for singing G-funk and prog leads.',
  },
  legato: {
    title: 'Legato Glide',
    description: 'When ON, pitch only slides when you overlap notes smoothly. Playing staccato notes jumps straight to pitch.',
  },
  lfoWave: {
    title: 'LFO Waveform',
    description: 'Shape of the Low-Frequency Oscillator: Triangle gives smooth vibrato, Square gives rhythmic trills, and S&H creates random sci-fi steps.',
  },
  lfoKeyReset: {
    title: 'LFO Key-Reset',
    description: 'When ON, every new note-on restarts the LFO phase from zero so filter sweeps and S&H steps lock tightly to your phrasing.',
  },
  lfoRate: {
    title: 'LFO Rate',
    description: 'Speed of the modulation wave in Hertz (cycles per second). Slow rates create evolving sweeps; 5–7 Hz gives natural vibrato.',
  },
  lfoPitchAmt: {
    title: 'LFO → Pitch (Vibrato)',
    description: 'Routes the LFO to wobble oscillator pitch up and down, adding expressive vibrato.',
  },
  lfoFilterAmt: {
    title: 'LFO → Filter (Wah / Growl)',
    description: 'Routes the LFO to sweep the filter cutoff automatically, creating pulsing wah or dubstep-style growls.',
  },
  osc1Wave: {
    title: 'Oscillator 1 Waveform',
    description: 'Core timbre of Osc 1: Sawtooth is bright and brassy, Pulse/Square is hollow, Triangle is soft, Sine is pure, and Dirt adds saturated sub-grit for aggressive leads.',
  },
  osc1Range: {
    title: 'Oscillator 1 Range',
    description: 'Octave foot-length selector modeled after pipe organs: 32\' is deep sub-bass, 8\' is standard pitch, 2\' is sparkling high.',
  },
  osc1Tune: {
    title: 'Oscillator 1 Tune',
    description: 'Fine-tunes Osc 1 pitch in semitones/cents. Subtle detuning against Osc 2 creates fat, chorused analog thickness.',
  },
  osc1PW: {
    title: 'Osc 1 Pulse Width',
    description: 'Adjusts the duty cycle of the Pulse wave. 50% is a classic hollow square; narrower widths sound nasal and reedy.',
  },
  osc2Wave: {
    title: 'Oscillator 2 Waveform',
    description: 'Core timbre of Osc 2. Mixing Sawtooth with Square or Overdriven Dirt yields huge, harmonically rich leads.',
  },
  osc2Range: {
    title: 'Oscillator 2 Range',
    description: 'Octave selector for Osc 2. Set one octave above Osc 1 (e.g., 16\' + 8\') for huge layered leads and brass.',
  },
  osc2Tune: {
    title: 'Oscillator 2 Fine Tune',
    description: 'Detunes Osc 2 relative to Osc 1. A few cents (+8 to +14) creates lush analog beating; +7 semitones tunes a power fifth.',
  },
  osc2PW: {
    title: 'Osc 2 Pulse Width',
    description: 'Adjusts the symmetry of Osc 2 when Pulse waveform is selected.',
  },
  oscSync: {
    title: 'Oscillator Hard Sync',
    description: 'Locks Osc 2\'s phase to Osc 1. Sweep Osc 2 Fine Tune or Range while Sync is ON for classic screaming 80s sync leads.',
  },
  noiseType: {
    title: 'Noise Color',
    description: 'White Noise is bright and hissy (great for snares and wind); Pink Noise is warmer and deeper (great for analog grit).',
  },
  osc1Level: {
    title: 'Osc 1 Mixer Level',
    description: 'Volume of Oscillator 1 feeding into the ladder filter. Pushing levels past 80% adds warm analog tape-style saturation.',
  },
  osc2Level: {
    title: 'Osc 2 Mixer Level',
    description: 'Volume of Oscillator 2 feeding into the ladder filter. Blend with Osc 1 for thickness or harmonic intervals.',
  },
  subLevel: {
    title: 'Sub-Oscillator Level',
    description: 'Adds a pure square wave locked one octave below Osc 1 - instant low-end weight for earth-shaking bass.',
  },
  noiseLevel: {
    title: 'Noise Level',
    description: 'Mixes analog noise into the filter for breathy flute attacks, percussion transients, or sci-fi textures.',
  },
  cutoff: {
    title: 'Filter Cutoff',
    description: 'Sets the frequency where the 24dB/oct Moog ladder filter starts removing bright harmonics. Turn down for warm bass, up for sizzle.',
  },
  resonance: {
    title: 'Resonance (Emphasis)',
    description: 'Boosts frequencies right at the cutoff point - turn up for classic acidic squelch or pure sine-like self-oscillation.',
  },
  filterContour: {
    title: 'Filter Contour Amount',
    description: 'Controls how strongly the Filter Envelope sweeps the cutoff open (or closed at negative values) each time you press a key.',
  },
  keyTrack: {
    title: 'Keyboard Tracking',
    description: 'Makes the filter open higher as you play higher notes on the keyboard, keeping upper octaves bright and consistent.',
  },
  filterMode: {
    title: 'Filter Model (24dB Moog / 303 Diode)',
    description: '24dB is the warm, round Minimoog transistor ladder. 303 switches to a brighter, squelchier 18dB-style diode ladder filter with Accent response.',
  },
  postDrive: {
    title: 'Post-Filter Fuzz Drive',
    description: 'Applies Big-Muff-style asymmetric distortion AFTER the ladder filter. Combine with high Resonance for screaming nasal 303 acid and vowel formants.',
  },
  velFilterAmt: {
    title: 'Velocity → Filter Sensitivity',
    description: 'Controls how strongly MIDI key velocity opens the filter envelope. Turn up for expressive soft-to-bright playing dynamics on a MIDI keyboard.',
  },
  filterA: {
    title: 'Filter Attack',
    description: 'Time it takes for the filter to sweep open after pressing a key. 0ms gives a snappy pluck; 200ms+ gives a lush brass swell.',
  },
  filterD: {
    title: 'Filter Decay',
    description: 'Time it takes for the filter sweep to fall back down to the Sustain level.',
  },
  filterS: {
    title: 'Filter Sustain',
    description: 'Brightness level the filter holds at while you keep the key pressed down.',
  },
  filterR: {
    title: 'Filter Release',
    description: 'Time it takes for the filter to close back down after you let go of the key.',
  },
  ampA: {
    title: 'Loudness Attack',
    description: 'Fade-in time for note volume. Near 0ms for punchy bass and plucks; longer for slow pads and bowed strings.',
  },
  ampD: {
    title: 'Loudness Decay',
    description: 'Time for volume to drop from peak loudness down to the Sustain level.',
  },
  ampS: {
    title: 'Loudness Sustain',
    description: 'Volume held while a key is kept pressed. Set to 0% for percussive plucks that fade out even while held.',
  },
  velAmpAmt: {
    title: 'Velocity → Amp Sensitivity',
    description: 'Controls how strongly MIDI key velocity scales note loudness. At 0%, every note plays at full volume regardless of how hard you strike the key.',
  },
  ampR: {
    title: 'Loudness Release',
    description: 'How long the note rings out after releasing the key.',
  },
  delayTime: {
    title: 'Tape Delay Time',
    description: 'Echo spacing in seconds. Around 0.375s gives a classic dotted-eighth Berlin-school pulse at 120 BPM.',
  },
  delayFeedback: {
    title: 'Delay Feedback',
    description: 'How many times the echo repeats before fading away.',
  },
  delayTone: {
    title: 'Delay Tone (Damping)',
    description: 'Rolls off high frequencies on each echo repeat, mimicking warm vintage magnetic tape.',
  },
  delayMix: {
    title: 'Delay Mix',
    description: 'Balances the dry synth signal with the stereo tape echoes.',
  },
  reverbDecay: {
    title: 'Reverb Decay',
    description: 'Size and length of the virtual acoustic space, from tight studio room to vast concert hall.',
  },
  reverbMix: {
    title: 'Reverb Mix',
    description: 'Blends lush algorithmic stereo reverb behind the synth.',
  },
  chorusOn: {
    title: 'Stereo Analog Chorus',
    description: 'Juno-style dual-LFO stereo BBD chorus that adds instant wide analog sheen to leads, brass, and pads.',
  },
  ottAmount: {
    title: '3-Band OTT Multiband',
    description: 'Linkwitz-Riley 3-band upward + downward compressor (Low/Mid/High) for hyper-present, glued club leads and basses.',
  },
  masterVol: {
    title: 'Master Output Volume',
    description: 'Final output gain feeding the built-in 1176-style peak limiter to prevent digital clipping.',
  },
  pitchBend: {
    title: 'Pitch Bend',
    description: 'Bends the pitch of all oscillators up or down by 2 semitones for expressive guitar-like phrasing.',
  },
  modWheel: {
    title: 'Modulation Wheel',
    description: 'Adds real-time LFO vibrato and filter shimmer as you push it up (or press V on your keyboard).',
  },
  oscilloscope: {
    title: 'Real-Time Oscilloscope',
    description: 'Shows the live audio waveform coming out of the synth - watch how waveshapes, detuning, and filtering sculpt the sound.',
  },
  filterDisplay: {
    title: 'Ladder Filter Curve',
    description: 'Visualizes the 24dB/oct low-pass frequency response and the resonant peak at the current cutoff.',
  },
  lfoBpmSync: {
    title: 'LFO BPM Sync',
    description: 'Locks the LFO rate to musical subdivisions (1/1 to 1/16) of the Master Clock BPM for tempo-tight wobbles and sweeps.',
  },
  delayBpmSync: {
    title: 'Delay BPM Sync',
    description: 'Locks the stereo tape delay time to musical subdivisions (1/2 to 1/16) of the Master Clock BPM.',
  },
  synthChannel: {
    title: 'Dual-Synth Channel Toggle',
    description: 'Switches the front panel between Synth 1 (driven by the 16-Step Sequencer) and Synth 2 (independent live lead channel).',
  },
  presetsRiff: {
    title: 'Presets & Riff Audition',
    description: 'Browse factory or saved user presets, save/delete your own patches, and preview them with Play Riff, Loop, and Speed.',
  },
  grooveDrums: {
    title: 'Groove Clock Drums & Level',
    description: 'Starts or stops the synthesized 10-pattern EDM/house drum machine locked to Master BPM, with dedicated LVL mix.',
  },
  grooveBpm: {
    title: 'Master Clock BPM',
    description: 'Sets the global tempo (80–180 BPM) shared by the Drum Machine, 16-Step Sequencer, LFO Sync, and Delay Sync.',
  },
  grooveSwing: {
    title: 'Shuffle / Swing (50%–72% UKG)',
    description: 'Toggle SWG ON/OFF and dial off-beat 16th-note swing from straight 50% up to triplet shuffle (66%) and full UKG (72%).',
  },
  groovePump: {
    title: 'Beat-Synced Sidechain Pump',
    description: 'Toggle PUMP ON/OFF to duck Synth 1 & Synth 2 around the Drum kick (or quarter-note beat) for classic club pumping.',
  },
  grooveSeq: {
    title: '16-Step Sequencer & Steps',
    description: 'Starts or stops the Synth 1 16-step sequencer and expands or collapses the step editor below.',
  },
  seqPatterns: {
    title: 'Sequencer Patterns & Harmonic Shift',
    description: 'Load curated 16-step grooves, save your own, shift octaves, transpose live to I / IV / V / VI, or generate a new pattern with Rand.',
  },
  seqSteps: {
    title: '16-Step Pads (Note / ON / ACC / SLD)',
    description: 'Set each step’s pitch (or click a note to step-record from MIDI/keys), toggle Gate ON, Acid Accent (ACC), or Legato Slide (SLD).',
  },
  seqPreset: {
    title: 'Sequencer Pattern Selector',
    description: 'Choose from 10 factory house, disco, and EDM basslines (with root keys) or load your own saved patterns.',
  },
  seqSave: {
    title: 'Save Custom Sequence',
    description: 'Saves your current 16-step groove into browser storage so it appears under Saved Sequences in the dropdown.',
  },
  seqOctave: {
    title: 'Sequencer Octave Shift',
    description: 'Transposes all 16 steps down or up by a full octave (12 semitones) without changing the pattern rhythm.',
  },
  seqHarmonic: {
    title: 'Harmonic Key Shift (I / IV / V / VI)',
    description: 'Transposes the entire sequence live to the Root (I), 4th (IV), 5th (V), or Minor 6th (VI) to build instant song progressions.',
  },
  seqRand: {
    title: 'Randomize Groove (Rand)',
    description: 'Generates a fresh, musically quantized C-minor EDM/acid 16-step pattern with random accents and slides.',
  },
  seqClear: {
    title: 'Clear Sequence',
    description: 'Turns off all 16 step gates, accents, and slides so you can program a new rhythm from scratch.',
  },
  seqNote: {
    title: 'Step Pitch & Step-Record',
    description: 'Use − / + to tune this step by semitones, or click the note name to arm it and play a key on your MIDI/QWERTY keyboard.',
  },
  seqGate: {
    title: 'Step Gate (ON / -)',
    description: 'Toggles whether this 16th-note step triggers a note (ON) or plays as a rest (-).',
  },
  seqAccent: {
    title: 'Acid Accent (ACC)',
    description: 'Boosts filter envelope punch, resonance, and output drive on this step for classic acid emphasis.',
  },
  seqSlide: {
    title: 'Legato Slide (SLD)',
    description: 'Holds the gate into the next step so pitch glides smoothly across the note transition instead of re-triggering.',
  },
  octaveShift: {
    title: 'Keyboard Octave Shift (Z / X)',
    description: 'Shifts the 3.5-octave on-screen keyboard and QWERTY keys up or down by octaves.',
  },
};
