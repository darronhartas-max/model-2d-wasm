import { FACTORY_PRESETS } from '../data/factoryPresets';
import { CommunityPatch, SynthCategory, SynthParams } from '../types/synth';

export interface SubmitPatchInput {
  name: string;
  author: string;
  category: SynthCategory;
  params: SynthParams;
  description?: string;
  parentPatchId?: string;
  parentPatchName?: string;
  parentAuthor?: string;
}

export interface PatchRepository {
  getPatches(): Promise<CommunityPatch[]>;
  getPatchById(patchId: string): Promise<CommunityPatch | null>;
  submitPatch(input: SubmitPatchInput): Promise<CommunityPatch>;
  votePatch(patchId: string): Promise<CommunityPatch>;
  hasVoted(patchId: string): boolean;
}

const STORAGE_PATCHES_KEY = 'modeld_community_patches_v1';
const STORAGE_VOTES_KEY = 'modeld_community_votes_v1';
const STORAGE_HANDLE_KEY = 'modeld_creator_handle_v1';
const STORAGE_VOTER_ID_KEY = 'modeld_voter_id_v1';

const SEED_PATCHES: CommunityPatch[] = [
  {
    id: 'detroit',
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
    id: 'solina1',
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
    id: 'rainpad',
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
    id: 'kraut01',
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
    id: 'acid303',
    name: 'Liquid Resonance 303',
    author: 'Dre_909',
    category: 'Bass',
    description: 'High-Q acid squelch pushed into diode overdrive.',
    params: {
      ...FACTORY_PRESETS[3].params,
      cutoff: 290,
      resonance: 0.84,
      filterD: 0.19,
    },
    votes: 19,
    parentPatchId: 'detroit',
    parentPatchName: 'Detroit Electro Sub',
    parentAuthor: 'Dre_909',
    createdAt: '2026-12-04T16:30:00Z',
  },
];

function getOrCreateVoterId(): string {
  try {
    let id = localStorage.getItem(STORAGE_VOTER_ID_KEY);
    if (!id) {
      id = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(STORAGE_VOTER_ID_KEY, id);
    }
    return id;
  } catch {
    return 'anon-voter';
  }
}

class LocalPatchRepository implements PatchRepository {
  public readPatches(): CommunityPatch[] {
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

  public writePatches(patches: CommunityPatch[]) {
    try {
      localStorage.setItem(STORAGE_PATCHES_KEY, JSON.stringify(patches));
    } catch {
      // ignore storage quota errors
    }
  }

  public readVotedIds(): Set<string> {
    try {
      const raw = localStorage.getItem(STORAGE_VOTES_KEY);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw) as string[]);
    } catch {
      return new Set();
    }
  }

  public writeVotedIds(ids: Set<string>) {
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

  public async getPatchById(patchId: string): Promise<CommunityPatch | null> {
    return this.readPatches().find((p) => p.id === patchId) ?? null;
  }

  public async submitPatch(input: SubmitPatchInput): Promise<CommunityPatch> {
    const patches = this.readPatches();
    const newPatch: CommunityPatch = {
      id: Math.random().toString(36).slice(2, 9),
      name: input.name.trim(),
      author: input.author.trim(),
      category: input.category,
      params: { ...input.params },
      description: input.description?.trim(),
      ...(input.parentPatchId
        ? {
            parentPatchId: input.parentPatchId,
            parentPatchName: input.parentPatchName,
            parentAuthor: input.parentAuthor,
          }
        : {}),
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

class CloudPatchRepository implements PatchRepository {
  private fallback = new LocalPatchRepository();

  public hasVoted(patchId: string): boolean {
    return this.fallback.hasVoted(patchId);
  }

  public async getPatches(): Promise<CommunityPatch[]> {
    try {
      const res = await fetch('/api/patches', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const patches = (await res.json()) as CommunityPatch[];
      if (Array.isArray(patches)) {
        this.fallback.writePatches(patches);
        return patches;
      }
      throw new Error('Invalid response');
    } catch {
      return this.fallback.getPatches();
    }
  }

  public async getPatchById(patchId: string): Promise<CommunityPatch | null> {
    try {
      const res = await fetch(`/api/patches/${encodeURIComponent(patchId)}`, {
        headers: { Accept: 'application/json' },
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as CommunityPatch;
    } catch {
      return this.fallback.getPatchById(patchId);
    }
  }

  public async submitPatch(input: SubmitPatchInput): Promise<CommunityPatch> {
    const voterId = getOrCreateVoterId();
    try {
      const res = await fetch('/api/patches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: input.name.trim(),
          author: input.author.trim(),
          category: input.category,
          description: input.description?.trim(),
          params: input.params,
          parentPatchId: input.parentPatchId,
          voterId,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || `Failed to publish (${res.status})`);
      }
      const created = (await res.json()) as CommunityPatch;
      const voted = this.fallback.readVotedIds();
      voted.add(created.id);
      this.fallback.writeVotedIds(voted);
      return created;
    } catch {
      return this.fallback.submitPatch(input);
    }
  }

  public async votePatch(patchId: string): Promise<CommunityPatch> {
    const voterId = getOrCreateVoterId();
    try {
      const res = await fetch(`/api/patches/${encodeURIComponent(patchId)}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ voterId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const updated = (await res.json()) as CommunityPatch;
      const voted = this.fallback.readVotedIds();
      voted.add(patchId);
      this.fallback.writeVotedIds(voted);
      return updated;
    } catch {
      return this.fallback.votePatch(patchId);
    }
  }
}

export const patchRepository: PatchRepository = new CloudPatchRepository();

export function getShortShareUrl(patchId: string): string {
  return `${window.location.origin}/p/${encodeURIComponent(patchId)}`;
}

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
