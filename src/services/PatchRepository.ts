import { FACTORY_PRESETS } from '../data/factoryPresets';
import { CommunityPatch, SynthCategory, SynthParams } from '../types/synth';

export interface SubmitPatchInput {
  name: string;
  author: string;
  category: SynthCategory;
  params: SynthParams;
  description?: string;
}

export interface PatchRepository {
  getPatches(): Promise<CommunityPatch[]>;
  submitPatch(input: SubmitPatchInput): Promise<CommunityPatch>;
  votePatch(patchId: string): Promise<CommunityPatch>;
  hasVoted(patchId: string): boolean;
}

const STORAGE_PATCHES_KEY = 'modeld_community_patches_v1';
const STORAGE_VOTES_KEY = 'modeld_community_votes_v1';
const STORAGE_HANDLE_KEY = 'modeld_creator_handle_v1';

const SEED_PATCHES: CommunityPatch[] = [
  {
    id: 'seed-1',
    name: 'Detroit Electro Sub',
    author: 'Dre_909',
    category: 'Bass',
    description: 'Punchy square-driven electro bass with tight envelope snap.',
    params: {
      ...FACTORY_PRESETS[0].params,
      cutoff: 165,
      resonance: 0.56,
      osc2PW: 0.32,
      filterD: 0.24,
      delayMix: 0.12,
    },
    votes: 42,
    createdAt: '2026-11-18T14:20:00Z',
  },
  {
    id: 'seed-2',
    name: 'Solina Warmth Lead',
    author: 'AnalogKate',
    category: 'Lead',
    description: 'Singing dual-saw lead with gentle vibrato and tape echo.',
    params: {
      ...FACTORY_PRESETS[1].params,
      osc2Tune: 0.14,
      cutoff: 1850,
      resonance: 0.22,
      reverbMix: 0.38,
    },
    votes: 35,
    createdAt: '2026-11-22T09:15:00Z',
  },
  {
    id: 'seed-3',
    name: 'Vangelis Rain Swell',
    author: 'AnalogKate',
    category: 'Brass',
    description: 'Slow-blooming cinematic brass pad with long hall tail.',
    params: {
      ...FACTORY_PRESETS[2].params,
      filterA: 0.42,
      cutoff: 210,
      reverbDecay: 0.90,
      reverbMix: 0.58,
    },
    votes: 29,
    createdAt: '2026-11-28T19:40:00Z',
  },
  {
    id: 'seed-4',
    name: 'Krautrock Clockwork',
    author: 'MoogWizard',
    category: 'Synth',
    description: 'Hypnotic narrow-pulse sequence with dotted-eighth delay.',
    params: {
      ...FACTORY_PRESETS[5].params,
      osc1PW: 0.22,
      resonance: 0.52,
      delayFeedback: 0.52,
    },
    votes: 24,
    createdAt: '2026-12-01T11:05:00Z',
  },
  {
    id: 'seed-5',
    name: 'Liquid Resonance 303',
    author: 'Dre_909',
    category: 'Bass',
    description: 'High-Q acid squelch pushed into ladder overdrive.',
    params: {
      ...FACTORY_PRESETS[3].params,
      cutoff: 290,
      resonance: 0.84,
      filterD: 0.19,
    },
    votes: 19,
    createdAt: '2026-12-04T16:30:00Z',
  },
];

class LocalPatchRepository implements PatchRepository {
  private readPatches(): CommunityPatch[] {
    try {
      const raw = localStorage.getItem(STORAGE_PATCHES_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_PATCHES_KEY, JSON.stringify(SEED_PATCHES));
        return [...SEED_PATCHES];
      }
      const parsed = JSON.parse(raw) as CommunityPatch[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...SEED_PATCHES];
    } catch {
      return [...SEED_PATCHES];
    }
  }

  private writePatches(patches: CommunityPatch[]) {
    try {
      localStorage.setItem(STORAGE_PATCHES_KEY, JSON.stringify(patches));
    } catch {
      // ignore storage quota errors
    }
  }

  private readVotedIds(): Set<string> {
    try {
      const raw = localStorage.getItem(STORAGE_VOTES_KEY);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw) as string[]);
    } catch {
      return new Set();
    }
  }

  private writeVotedIds(ids: Set<string>) {
    try {
      localStorage.setItem(STORAGE_VOTES_KEY, JSON.stringify([...ids]));
    } catch {
      // ignore
    }
  }

  public hasVoted(patchId: string): boolean {
    return this.readVotedIds().has(patchId);
  }

  public async getPatches(): Promise<CommunityPatch[]> {
    return this.readPatches().sort((a, b) => b.votes - a.votes);
  }

  public async submitPatch(input: SubmitPatchInput): Promise<CommunityPatch> {
    const patches = this.readPatches();
    const newPatch: CommunityPatch = {
      id: `patch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: input.name.trim(),
      author: input.author.trim(),
      category: input.category,
      params: { ...input.params },
      description: input.description?.trim(),
      votes: 1,
      createdAt: new Date().toISOString(),
    };
    const voted = this.readVotedIds();
    voted.add(newPatch.id);
    this.writeVotedIds(voted);

    const updated = [newPatch, ...patches];
    this.writePatches(updated);
    return newPatch;
  }

  public async votePatch(patchId: string): Promise<CommunityPatch> {
    const voted = this.readVotedIds();
    const patches = this.readPatches();
    const target = patches.find((p) => p.id === patchId);
    if (!target) {
      throw new Error('Patch not found');
    }
    if (voted.has(patchId)) {
      return target;
    }
    target.votes += 1;
    voted.add(patchId);
    this.writeVotedIds(voted);
    this.writePatches(patches);
    return { ...target };
  }
}

export const patchRepository: PatchRepository = new LocalPatchRepository();

export function getSavedCreatorHandle(): string {
  try {
    return localStorage.getItem(STORAGE_HANDLE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveCreatorHandle(handle: string) {
  try {
    localStorage.setItem(STORAGE_HANDLE_KEY, handle.trim());
  } catch {
    // ignore
  }
}
