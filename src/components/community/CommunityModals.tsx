import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Flame,
  GitBranch,
  Link2,
  Play,
  Square,
  ThumbsUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  getSavedCreatorHandle,
  getShortShareUrl,
  patchRepository,
  saveCreatorHandle,
} from '../../services/PatchRepository';
import { CommunityPatch, SynthCategory, SynthParams } from '../../types/synth';
import { areParamsEqual } from '../../utils/patchSerialization';

const CATEGORIES: SynthCategory[] = ['Bass', 'Lead', 'Brass', 'Synth', 'FX'];

const CATEGORY_BADGE_CLASSES: Record<SynthCategory, string> = {
  Bass: 'bg-[#15607A]/30 text-sky-300 ring-1 ring-[#15607A]',
  Lead: 'bg-[#C6831E]/25 text-amber-300 ring-1 ring-[#C6831E]',
  Brass: 'bg-[#9E2A55]/30 text-rose-300 ring-1 ring-[#9E2A55]',
  Synth: 'bg-[#4E7A27]/30 text-lime-300 ring-1 ring-[#4E7A27]',
  FX: 'bg-[#1976D2]/25 text-blue-300 ring-1 ring-[#1976D2]',
};

interface SubmitPatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentParams: SynthParams;
  loadedBaselineParams: SynthParams;
  loadedPresetName: string;
  parentPatch?: { id: string; name: string; author: string } | null;
  onSubmitted: (patch: CommunityPatch) => void;
}

export const SubmitPatchModal: React.FC<SubmitPatchModalProps> = ({
  isOpen,
  onClose,
  currentParams,
  loadedBaselineParams,
  loadedPresetName,
  parentPatch,
  onSubmitted,
}) => {
  const [name, setName] = useState('');
  const [author, setAuthor] = useState(() => getSavedCreatorHandle());
  const [category, setCategory] = useState<SynthCategory>('Bass');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const isUnchanged = areParamsEqual(currentParams, loadedBaselineParams);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isUnchanged) {
      setError(`Tweak at least one knob or switch from "${loadedPresetName}" before submitting!`);
      return;
    }
    if (!name.trim()) {
      setError('Please enter a Patch Name.');
      return;
    }
    if (!author.trim()) {
      setError('Please enter Your Name / Handle so we can credit you.');
      return;
    }

    try {
      setSubmitting(true);
      saveCreatorHandle(author);
      const created = await patchRepository.submitPatch({
        name,
        author,
        category,
        params: currentParams,
        description,
        ...(parentPatch
          ? {
              parentPatchId: parentPatch.id,
              parentPatchName: parentPatch.name,
              parentAuthor: parentPatch.author,
            }
          : {}),
      });
      setName('');
      setDescription('');
      onSubmitted(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit patch.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-[#1F2328] p-5 shadow-2xl ring-1 ring-white/15">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Upload className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Submit Your Sound
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#8E96A3] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {parentPatch && (
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-[#15607A]/25 px-3 py-2 text-xs text-sky-300 ring-1 ring-[#15607A]/60">
            <GitBranch className="h-3.5 w-3.5 shrink-0" />
            <span>
              Remixing <strong>{parentPatch.name}</strong> by <strong>{parentPatch.author}</strong>
            </span>
          </div>
        )}

        {isUnchanged && (
          <div className="mb-3 rounded-lg bg-amber-500/15 px-3 py-2 text-xs text-amber-300 ring-1 ring-amber-400/30">
            Your current settings match <strong>{loadedPresetName}</strong>. Dial in your own twist on the panel before publishing!
          </div>
        )}

        {error && (
          <div className="mb-3 rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-300 ring-1 ring-rose-500/30">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9AA2AE]">
              Patch Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Midnight Juno Bass"
              maxLength={40}
              className="w-full rounded-lg bg-[#14171A] px-3 py-2 text-sm text-white placeholder-[#5B6370] ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#1976D2]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9AA2AE]">
                Your Name / Handle
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="@synthwave"
                maxLength={28}
                className="w-full rounded-lg bg-[#14171A] px-3 py-2 text-sm text-white placeholder-[#5B6370] ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#1976D2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9AA2AE]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SynthCategory)}
                className="w-full rounded-lg bg-[#14171A] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#1976D2]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9AA2AE]">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short sonic description..."
              maxLength={80}
              className="w-full rounded-lg bg-[#14171A] px-3 py-2 text-sm text-white placeholder-[#5B6370] ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#1976D2]"
            />
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3.5 py-2 text-xs font-semibold text-[#A8B0BC] hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isUnchanged}
              className="flex items-center gap-1.5 rounded-lg bg-[#C6831E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#D99124] disabled:opacity-45 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              {submitting ? 'Publishing...' : 'Publish Patch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CommunityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  patches: CommunityPatch[];
  auditioningPatchId?: string | null;
  onAuditionPatch: (patch: CommunityPatch) => void;
  onVote: (patchId: string) => void;
  onLoadPatch: (patch: CommunityPatch) => void;
}

export const CommunityDrawer: React.FC<CommunityDrawerProps> = ({
  isOpen,
  onClose,
  patches,
  auditioningPatchId,
  onAuditionPatch,
  onVote,
  onLoadPatch,
}) => {
  const [activeTab, setActiveTab] = useState<'sounds' | 'trees' | 'designers'>('sounds');
  const [copiedPatchId, setCopiedPatchId] = useState<string | null>(null);

  const handleCopyShortUrl = async (patchId: string) => {
    try {
      await navigator.clipboard.writeText(getShortShareUrl(patchId));
      setCopiedPatchId(patchId);
      window.setTimeout(() => setCopiedPatchId((cur) => (cur === patchId ? null : cur)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const { childrenByParent, rootPatches, remixCountById } = useMemo(() => {
    const byId = new Set(patches.map((p) => p.id));
    const children = new Map<string, CommunityPatch[]>();
    const counts = new Map<string, number>();

    patches.forEach((p) => {
      if (p.parentPatchId && byId.has(p.parentPatchId)) {
        const list = children.get(p.parentPatchId) || [];
        list.push(p);
        children.set(p.parentPatchId, list);
        counts.set(p.parentPatchId, (counts.get(p.parentPatchId) || 0) + 1);
      }
    });

    const roots = patches.filter((p) => !p.parentPatchId || !byId.has(p.parentPatchId));
    return { childrenByParent: children, rootPatches: roots, remixCountById: counts };
  }, [patches]);

  const designersLeaderboard = useMemo(() => {
    const map = new Map<string, { author: string; totalVotes: number; patchCount: number }>();
    patches.forEach((p) => {
      const existing = map.get(p.author) || { author: p.author, totalVotes: 0, patchCount: 0 };
      existing.totalVotes += p.votes;
      existing.patchCount += 1;
      map.set(p.author, existing);
    });
    return Array.from(map.values()).sort(
      (a, b) => b.totalVotes - a.totalVotes || b.patchCount - a.patchCount
    );
  }, [patches]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-lg flex-col bg-[#1B1F24] shadow-2xl ring-1 ring-white/15">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Community Patches &amp; Leaderboards
            </h3>
            <p className="text-xs text-[#8E96A3]">
              Audition user patches or climb the Sound Designer rankings
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8E96A3] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Triple Leaderboard & Remix Tree Tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-white/10 bg-[#15181C] p-2">
          <button
            type="button"
            onClick={() => setActiveTab('sounds')}
            className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'sounds'
                ? 'bg-[#1976D2] text-white shadow'
                : 'text-[#8E96A3] hover:text-white'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Top Sounds
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('trees')}
            className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'trees'
                ? 'bg-[#15607A] text-white shadow'
                : 'text-[#8E96A3] hover:text-white'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            Remix Trees
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('designers')}
            className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'designers'
                ? 'bg-[#C6831E] text-white shadow'
                : 'text-[#8E96A3] hover:text-white'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Designers
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {activeTab === 'sounds' ? (
            patches.map((patch, idx) => {
              const voted = patchRepository.hasVoted(patch.id);
              return (
                <div
                  key={patch.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#22262B] p-3 ring-1 ring-white/8 hover:ring-white/20 transition-all"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#6E7785]">
                        #{idx + 1}
                      </span>
                      <span className="truncate text-sm font-bold text-white">{patch.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          CATEGORY_BADGE_CLASSES[patch.category]
                        }`}
                      >
                        {patch.category}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9AA2AE]">
                      <span>
                        by <strong className="text-[#E6E8EB]">{patch.author}</strong>
                      </span>
                      {patch.parentPatchName && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-sky-300">
                          <GitBranch className="h-3 w-3" />
                          from {patch.parentPatchName}
                        </span>
                      )}
                      {(remixCountById.get(patch.id) || 0) > 0 && (
                        <span className="text-[11px] font-mono text-emerald-300">
                          • {remixCountById.get(patch.id)} {remixCountById.get(patch.id) === 1 ? 'remix' : 'remixes'}
                        </span>
                      )}
                      {patch.description && (
                        <span className="truncate text-[#6E7785]">• {patch.description}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      title={
                        auditioningPatchId === patch.id
                          ? 'Stop preview'
                          : `Preview "${patch.name}" without overwriting your current patch`
                      }
                      onClick={() => onAuditionPatch(patch)}
                      className={`flex items-center gap-1 rounded-lg px-2 py-1.5 font-mono text-[11px] font-bold transition-all cursor-pointer ${
                        auditioningPatchId === patch.id
                          ? 'bg-rose-600 text-white shadow'
                          : 'bg-[#C6831E]/20 text-amber-300 ring-1 ring-[#C6831E]/50 hover:bg-[#C6831E]/35'
                      }`}
                    >
                      {auditioningPatchId === patch.id ? (
                        <Square className="h-3 w-3 fill-current" />
                      ) : (
                        <Play className="h-3 w-3 fill-current" />
                      )}
                    </button>
                    <button
                      type="button"
                      title={`Copy short share URL (/p/${patch.id})`}
                      onClick={() => void handleCopyShortUrl(patch.id)}
                      className="flex items-center gap-1 rounded-lg bg-[#14171A] px-2 py-1.5 font-mono text-[11px] text-[#9AA2AE] ring-1 ring-white/10 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <Link2 className="h-3 w-3" />
                      {copiedPatchId === patch.id ? 'Copied' : ''}
                    </button>
                    <button
                      type="button"
                      disabled={voted}
                      onClick={() => onVote(patch.id)}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold transition-all cursor-pointer ${
                        voted
                          ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                          : 'bg-[#14171A] text-[#C5CCD6] ring-1 ring-white/10 hover:bg-white/10'
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      {patch.votes}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadPatch(patch);
                        onClose();
                      }}
                      className="rounded-lg bg-[#1976D2] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E88E5] cursor-pointer"
                    >
                      Load Patch
                    </button>
                  </div>
                </div>
              );
            })
          ) : activeTab === 'trees' ? (
            (() => {
              const renderTreeNode = (patch: CommunityPatch, depth: number): React.ReactNode => {
                const children = childrenByParent.get(patch.id) || [];
                const voted = patchRepository.hasVoted(patch.id);
                return (
                  <div key={patch.id} className={depth > 0 ? 'ml-4 border-l border-[#15607A]/50 pl-3 mt-2' : ''}>
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#22262B] p-2.5 ring-1 ring-white/8">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {depth > 0 && <GitBranch className="h-3 w-3 shrink-0 text-sky-400" />}
                          <span className="truncate text-xs font-bold text-white">{patch.name}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                              CATEGORY_BADGE_CLASSES[patch.category]
                            }`}
                          >
                            {patch.category}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#8E96A3]">
                          <span>by {patch.author}</span>
                          <span className="font-mono text-[#6E7785]">/p/{patch.id}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          title={
                            auditioningPatchId === patch.id
                              ? 'Stop preview'
                              : `Preview "${patch.name}"`
                          }
                          onClick={() => onAuditionPatch(patch)}
                          className={`rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer ${
                            auditioningPatchId === patch.id
                              ? 'bg-rose-600 text-white'
                              : 'bg-[#C6831E]/20 text-amber-300 ring-1 ring-[#C6831E]/50 hover:bg-[#C6831E]/35'
                          }`}
                        >
                          {auditioningPatchId === patch.id ? (
                            <Square className="h-3 w-3 fill-current" />
                          ) : (
                            <Play className="h-3 w-3 fill-current" />
                          )}
                        </button>
                        <button
                          type="button"
                          title={`Copy short share URL (/p/${patch.id})`}
                          onClick={() => void handleCopyShortUrl(patch.id)}
                          className="rounded-lg bg-[#14171A] px-2 py-1 font-mono text-[10px] text-[#9AA2AE] ring-1 ring-white/10 hover:text-white cursor-pointer"
                        >
                          {copiedPatchId === patch.id ? 'Copied' : <Link2 className="h-3 w-3" />}
                        </button>
                        <button
                          type="button"
                          disabled={voted}
                          onClick={() => onVote(patch.id)}
                          className={`flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-[11px] font-bold cursor-pointer ${
                            voted ? 'bg-amber-500/20 text-amber-300' : 'bg-[#14171A] text-[#C5CCD6]'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" />
                          {patch.votes}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onLoadPatch(patch);
                            onClose();
                          }}
                          className="rounded-lg bg-[#1976D2] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#1E88E5] cursor-pointer"
                        >
                          Load
                        </button>
                      </div>
                    </div>
                    {children.map((child) => renderTreeNode(child, depth + 1))}
                  </div>
                );
              };
              return rootPatches.map((root) => renderTreeNode(root, 0));
            })()
          ) : (
            designersLeaderboard.map((creator, idx) => (
              <div
                key={creator.author}
                className="flex items-center justify-between rounded-xl bg-[#22262B] p-3.5 ring-1 ring-white/8"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                      idx === 0
                        ? 'bg-amber-500/25 text-amber-300 ring-1 ring-amber-400/50'
                        : idx === 1
                        ? 'bg-slate-400/20 text-slate-200 ring-1 ring-slate-400/40'
                        : idx === 2
                        ? 'bg-orange-700/30 text-orange-300 ring-1 ring-orange-500/40'
                        : 'bg-[#14171A] text-[#8E96A3]'
                    }`}
                  >
                    {idx === 0 ? <Award className="h-4 w-4" /> : `#${idx + 1}`}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{creator.author}</div>
                    <div className="text-xs text-[#8E96A3]">
                      {creator.patchCount} {creator.patchCount === 1 ? 'published patch' : 'published patches'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm font-bold text-amber-400">
                    {creator.totalVotes}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[#6E7785]">
                    Total Votes
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
