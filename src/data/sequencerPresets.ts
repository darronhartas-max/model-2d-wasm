import { SeqStep } from '../audio/DrumMachineEngine';

export interface SequencerPreset {
  id: string;
  name: string;
  steps: SeqStep[];
  isUser?: boolean;
}

const s = (note: number, active = true, accent = false, slide = false): SeqStep => ({
  active,
  note,
  accent,
  slide,
});

const rest = (note = 48): SeqStep => ({
  active: false,
  note,
  accent: false,
  slide: false,
});

export const FACTORY_SEQUENCES: SequencerPreset[] = [
  {
    id: 'seq-edm-acid-hook',
    name: 'EDM Acid Hook (C Min)',
    steps: [
      s(48, true, true, false),
      rest(48),
      s(48, true, false, true),
      s(60, true, true, false),
      rest(48),
      s(51, true, false, false),
      s(48, true, false, false),
      rest(48),
      s(55, true, true, false),
      rest(55),
      s(58, true, false, true),
      s(60, true, true, false),
      rest(48),
      s(55, true, false, false),
      s(51, true, false, false),
      s(46, true, false, false),
    ],
  },
  {
    id: 'seq-blade-303',
    name: 'Blade Rave (G / A#)',
    steps: [
      s(43, true, true, true),
      s(43, true, false, false),
      s(43, true, false, false),
      s(43, true, false, false),
      rest(43),
      s(46, true, false, false),
      s(46, true, true, false),
      rest(46),
      s(46, true, false, false),
      rest(46),
      s(46, true, true, true),
      s(46, true, false, false),
      s(46, true, false, false),
      s(46, true, false, false),
      rest(46),
      s(46, true, false, false),
    ],
  },
  {
    id: 'seq-disco-octaves',
    name: '1977 Disco Octaves',
    steps: [
      s(45, true, true, false),
      s(57, true, false, false),
      s(45, true, false, false),
      s(57, true, false, false),
      s(48, true, true, false),
      s(60, true, false, false),
      s(48, true, false, false),
      s(60, true, false, false),
      s(50, true, true, false),
      s(62, true, false, false),
      s(50, true, false, false),
      s(62, true, false, false),
      s(52, true, true, false),
      s(64, true, false, false),
      s(55, true, false, false),
      s(57, true, true, false),
    ],
  },
  {
    id: 'seq-berlin-arp',
    name: 'Berlin Hypno Arp',
    steps: [
      s(48, true, true, false),
      s(55, true, false, false),
      s(60, true, false, false),
      s(63, true, true, false),
      s(60, true, false, false),
      s(55, true, false, false),
      s(58, true, true, false),
      s(62, true, false, false),
      s(67, true, true, false),
      s(62, true, false, false),
      s(58, true, false, false),
      s(55, true, false, false),
      s(60, true, true, false),
      s(55, true, false, false),
      s(51, true, false, false),
      s(48, true, false, false),
    ],
  },
  {
    id: 'seq-electro-bass',
    name: 'Detroit Electro Groove',
    steps: [
      s(40, true, true, false),
      rest(40),
      rest(40),
      s(40, true, false, false),
      rest(40),
      rest(40),
      s(52, true, true, false),
      rest(52),
      s(43, true, false, false),
      rest(43),
      s(47, true, true, true),
      s(52, true, false, false),
      rest(40),
      s(40, true, false, false),
      s(45, true, false, false),
      s(47, true, true, false),
    ],
  },
  {
    id: 'seq-house-pluck',
    name: 'Classic House Pluck',
    steps: [
      s(53, true, true, false),
      rest(53),
      s(53, true, false, false),
      s(60, true, false, false),
      rest(53),
      s(57, true, true, false),
      rest(57),
      s(60, true, false, false),
      s(62, true, true, false),
      rest(62),
      s(60, true, false, false),
      s(57, true, false, false),
      rest(53),
      s(55, true, true, false),
      s(57, true, false, false),
      rest(53),
    ],
  },
];

const USER_SEQUENCES_KEY = 'modeld_user_sequences_v1';

export function loadUserSequences(): SequencerPreset[] {
  try {
    const raw = localStorage.getItem(USER_SEQUENCES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SequencerPreset[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserSequence(name: string, steps: SeqStep[]): SequencerPreset[] {
  const existing = loadUserSequences();
  const nextItem: SequencerPreset = {
    id: `user-seq-${Date.now()}`,
    name: name.trim(),
    steps: steps.map((step) => ({ ...step })),
    isUser: true,
  };
  const updated = [...existing, nextItem];
  try {
    localStorage.setItem(USER_SEQUENCES_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return updated;
}
