export type SiteRoute =
  | 'home'
  | 'model-2d'
  | 'model-2d-manual'
  | 'model-2d-architecture'
  | 'resources'
  | 'legal';

export interface SynthDepotProduct {
  id: string;
  name: string;
  tagline: string;
  description: string;
  status: 'live' | 'coming-soon';
  accent: '#1976D2' | '#1B6B85' | '#5D872C' | '#A82E5B' | '#CF8A1E';
  route?: SiteRoute;
  badges: string[];
}

/**
 * Add new SynthDepot apps, instruments, or sound packs here
 * and they automatically appear on the Home page.
 */
export const SYNTHDEPOT_PRODUCTS: SynthDepotProduct[] = [
  {
    id: 'model-2d-wasm',
    name: 'MODEL 2D WASM',
    tagline: 'Dual-Synth Analog-Style & Acid-Style Hybrid',
    description:
      'Two independent Faust WebAssembly AudioWorklet synthesizers with switchable 24dB 4-pole ladder & 18dB 3-pole diode filters, 110 Hz clean-sub Fuzz Drive, 3-band OTT multiband compression, modulated FDN reverb, 16-step sequencer, Groove Clock drums with UKG Swing & Sidechain Pump, Master Safety Limiter, WebMIDI velocity sensitivity, DAW .WAV loop export, and 9:16 social video.',
    status: 'live',
    accent: '#1976D2',
    route: 'model-2d',
    badges: ['Faust WASM', 'Dual Synth', 'WAV + Video Export', 'Free & Open Source'],
  },
  {
    id: 'preset-vault',
    name: 'Cloud Patch Vault & Remix Trees',
    tagline: 'Short /p/<id> Links, Live Audition & Creator Leaderboards',
    description:
      'Dial in a bass, lead, or acid sequence, share it via a short /p/<id> link, audition community patches before loading, and explore parent-to-child Remix Trees.',
    status: 'live',
    accent: '#CF8A1E',
    route: 'model-2d',
    badges: ['Short /p/ URLs', 'Remix Trees', 'Live Audition'],
  },
  {
    id: 'future-poly-lab',
    name: 'Next-Gen SynthDepot Instruments',
    tagline: 'Polyphonic & Sample-Based Web Instruments',
    description:
      'More zero-install browser instruments, drum tools, and producer utilities by Darron H Lee are in active development - all built for instant desktop & mobile creativity.',
    status: 'coming-soon',
    accent: '#1B6B85',
    route: 'resources',
    badges: ['In Development', 'Zero Install', 'Web Audio'],
  },
];

export interface ProducerResource {
  title: string;
  category: string;
  description: string;
  accent: string;
  actionLabel: string;
  route?: SiteRoute;
  externalUrl?: string;
}

export const PRODUCER_RESOURCES: ProducerResource[] = [
  {
    title: 'MODEL 2D WASM - User Manual & MIDI Map',
    category: 'Documentation',
    description:
      'Complete walkthrough of the 6 hardware rails, QWERTY shortcuts, Arturia/USB WebMIDI CC mappings, 303 Accent velocity, and Dual-Synth jamming.',
    accent: '#1B6B85',
    actionLabel: 'Read Manual',
    route: 'model-2d-manual',
  },
  {
    title: 'Faust DSP & WebAssembly Architecture',
    category: 'Engineering',
    description:
      'Technical deep dive into PolyBLEP anti-aliasing, 24dB 4-pole vs. 18dB 3-pole diode ladder filters, sample-accurate AudioParam sequencing, and client-side video capture.',
    accent: '#A82E5B',
    actionLabel: 'View Architecture',
    route: 'model-2d-architecture',
  },
  {
    title: 'Open-Source Repository (GitHub)',
    category: 'Source Code',
    description:
      'Inspect the Faust .dsp source, React 19 + TypeScript components, or fork MODEL 2D WASM to build your own web instruments.',
    accent: '#5D872C',
    actionLabel: 'Open GitHub',
    externalUrl: 'https://github.com/darronhartas-max/model-2d-wasm',
  },
];
