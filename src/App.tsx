import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Globe,
  Link2,
  Play,
  Power,
  Repeat,
  Save,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import synthDepotLogo from './assets/synthdepot-logo.jpg';
import { DEFAULT_SEQ_STEPS, SeqStep, drumMachine } from './audio/DrumMachineEngine';
import { EngineStatus, SynthId, synthEngine } from './audio/FaustSynthEngine';
import { CommunityDrawer, SubmitPatchModal } from './components/community/CommunityModals';
import { SocialRecordModal } from './components/social/SocialRecordModal';
import {
  DirtGlyph,
  EnvelopeGlyph,
  FilterSlopeGlyph,
  LfoGlyph,
  MixerGlyph,
  PulseGlyph,
  SawGlyph,
  SineGlyph,
  SpeakerGlyph,
  TriangleGlyph,
} from './components/synth/SynthGlyphs';
import { DrumClockRail } from './components/synth/DrumClockRail';
import { ModuleRail } from './components/synth/ModuleRail';
import { RockerSwitch } from './components/synth/RockerSwitch';
import { RotaryKnob } from './components/synth/RotaryKnob';
import { SegmentedSelector } from './components/synth/SegmentedSelector';
import { SequencerRail } from './components/synth/SequencerRail';
import { SynthKeyboard } from './components/synth/SynthKeyboard';
import { FilterCurveDisplay, Oscilloscope } from './components/synth/Visualizers';
import { FACTORY_PRESETS } from './data/factoryPresets';
import { LEARN_TOOLTIPS, LearnTooltipInfo } from './data/learnTooltips';
import { useAuditionPlayer } from './hooks/useAuditionPlayer';
import { useWebMIDI } from './hooks/useWebMIDI';
import { patchRepository } from './services/PatchRepository';
import {
  CommunityPatch,
  DEFAULT_SYNTH_PARAMS,
  SynthParamKey,
  SynthParams,
  SynthPreset,
} from './types/synth';
import { getPatchFromUrl, syncUrlWithParams } from './utils/patchSerialization';
import { SiteNavBar } from './components/site/SiteChrome';
import type { SiteRoute } from './data/siteProducts';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { Model2DArchPage } from './pages/Model2DArchPage';
import { Model2DManualPage } from './pages/Model2DManualPage';
import { ResourcesPage } from './pages/ResourcesPage';

const PATH_TO_ROUTE: Record<string, SiteRoute> = {
  '/': 'home',
  '/model-2d': 'model-2d',
  '/model-2d/manual': 'model-2d-manual',
  '/model-2d/architecture': 'model-2d-architecture',
  '/resources': 'resources',
  '/legal': 'legal',
};

const ROUTE_TO_PATH: Record<SiteRoute, string> = {
  home: '/',
  'model-2d': '/model-2d',
  'model-2d-manual': '/model-2d/manual',
  'model-2d-architecture': '/model-2d/architecture',
  resources: '/resources',
  legal: '/legal',
};

const HASH_TO_ROUTE: Record<string, SiteRoute> = {
  '#/': 'home',
  '#/model-2d': 'model-2d',
  '#/model-2d/manual': 'model-2d-manual',
  '#/model-2d/architecture': 'model-2d-architecture',
  '#/resources': 'resources',
  '#/legal': 'legal',
};

function getShortPatchIdFromLocation(): string | null {
  const match = window.location.pathname.match(/^\/p\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getRouteFromLocation(): SiteRoute {
  if (
    getShortPatchIdFromLocation() ||
    new URLSearchParams(window.location.search).has('patch') ||
    window.location.hash.startsWith('#patch=')
  ) {
    return 'model-2d';
  }
  if (window.location.hash && HASH_TO_ROUTE[window.location.hash]) {
    return HASH_TO_ROUTE[window.location.hash];
  }
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_ROUTE[normalizedPath] ?? 'home';
}

const LOCAL_PRESETS_KEY = 'modeld_user_presets_v1';

const WAVE_OPTIONS = [
  { value: 0, label: 'SAW', icon: <SawGlyph className="w-5 h-3.5" />, title: 'PolyBLEP Sawtooth' },
  { value: 1, label: 'PLS', icon: <PulseGlyph className="w-5 h-3.5" />, title: 'Band-limited Pulse / Square' },
  { value: 2, label: 'TRI', icon: <TriangleGlyph className="w-5 h-3.5" />, title: 'PolyBLEP Triangle' },
  { value: 3, label: 'SIN', icon: <SineGlyph className="w-5 h-3.5" />, title: 'Pure Sine' },
  { value: 4, label: 'DRT', icon: <DirtGlyph className="w-5 h-3.5" />, title: 'Overdriven Dirty Saw' },
];

const RANGE_OPTIONS = [
  { value: -2, label: "32'" },
  { value: -1, label: "16'" },
  { value: 0, label: "8'" },
  { value: 1, label: "4'" },
  { value: 2, label: "2'" },
];

const LFO_WAVE_OPTIONS = [
  { value: 0, label: 'TRI', icon: <TriangleGlyph className="w-4 h-3" />, title: 'Triangle LFO' },
  { value: 1, label: 'SQR', icon: <PulseGlyph className="w-4 h-3" />, title: 'Square LFO' },
  { value: 2, label: 'S&H', title: 'Sample & Hold' },
];

const KEYTRACK_OPTIONS = [
  { value: 0, label: 'OFF' },
  { value: 0.5, label: '50%' },
  { value: 1, label: '100%' },
];

const SYNC_DIVISIONS = [
  { label: '1/1', beats: 4 },
  { label: '1/2', beats: 2 },
  { label: '1/4.', beats: 1.5 },
  { label: '1/4', beats: 1 },
  { label: '1/8.', beats: 0.75 },
  { label: '1/8', beats: 0.5 },
  { label: '1/16', beats: 0.25 },
] as const;

function loadLocalPresets(): SynthPreset[] {
  try {
    const raw = localStorage.getItem(LOCAL_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SynthPreset[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const [userPresets, setUserPresets] = useState<SynthPreset[]>(() => loadLocalPresets());
  const allPresets = useMemo(() => [...FACTORY_PRESETS, ...userPresets], [userPresets]);

  const initialUrlPatch = useMemo(() => getPatchFromUrl(), []);
  const [route, setRoute] = useState<SiteRoute>(() => getRouteFromLocation());

  useEffect(() => {
    const syncFromLocation = () => {
      setRoute(getRouteFromLocation());
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  const navigate = useCallback((nextRoute: SiteRoute) => {
    setRoute(nextRoute);
    const targetPath = ROUTE_TO_PATH[nextRoute];
    if (
      window.location.pathname !== targetPath ||
      window.location.search !== '' ||
      window.location.hash !== ''
    ) {
      window.history.pushState({ route: nextRoute }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const defaultS2Preset = useMemo(
    () => FACTORY_PRESETS.find((p) => p.id === 'studio-cut-lead') || FACTORY_PRESETS[0],
    []
  );
  const [activeSynthId, setActiveSynthId] = useState<SynthId>(1);
  const [synthSlots, setSynthSlots] = useState<
    Record<SynthId, { presetId: string; params: SynthParams; baseline: SynthParams }>
  >(() => ({
    1: {
      presetId: FACTORY_PRESETS[0].id,
      params: initialUrlPatch ?? { ...FACTORY_PRESETS[0].params },
      baseline: initialUrlPatch ?? { ...FACTORY_PRESETS[0].params },
    },
    2: {
      presetId: defaultS2Preset.id,
      params: { ...defaultS2Preset.params },
      baseline: { ...defaultS2Preset.params },
    },
  }));

  const activeSlot = synthSlots[activeSynthId];
  const selectedPresetId = activeSlot.presetId;
  const params = activeSlot.params;
  const baselineParams = activeSlot.baseline;

  const [engineStatus, setEngineStatus] = useState<EngineStatus>(synthEngine.getStatus());
  const [engineError, setEngineError] = useState<string | null>(null);
  const [activeNotes, setActiveNotes] = useState<number[]>([]);
  const [pitchBend, setPitchBend] = useState(0);
  const [modWheel, setModWheel] = useState(0);

  const [learnMode, setLearnMode] = useState(false);
  const [learnHover, setLearnHover] = useState<LearnTooltipInfo | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mobileModule, setMobileModule] = useState<'filter' | 'osc' | 'lfo' | 'mix' | 'env' | 'fx' | 'all'>('filter');
  const [bpm, setBpm] = useState(128);
  const [lfoBpmSync, setLfoBpmSync] = useState(false);
  const [lfoSyncDiv, setLfoSyncDiv] = useState<string>('1/4');
  const [delayBpmSync, setDelayBpmSync] = useState(false);
  const [delaySyncDiv, setDelaySyncDiv] = useState<string>('1/8.');
  const [showSequencer, setShowSequencer] = useState(false);
  const [seqSteps, setSeqSteps] = useState<SeqStep[]>(() =>
    DEFAULT_SEQ_STEPS.map((s) => ({ ...s }))
  );
  const [seqCurrentStep, setSeqCurrentStep] = useState(0);
  const [seqIsPlaying, setSeqIsPlaying] = useState(false);
  const [selectedSeqStep, setSelectedSeqStep] = useState<number | null>(null);

  const [communityPatches, setCommunityPatches] = useState<CommunityPatch[]>([]);
  const [sourceCommunityPatch, setSourceCommunityPatch] = useState<{
    id: string;
    name: string;
    author: string;
  } | null>(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isCommunityOpen, setIsCommunityOpen] = useState(false);
  const [auditioningCommunityPatchId, setAuditioningCommunityPatchId] = useState<string | null>(null);
  const [isRecordOpen, setIsRecordOpen] = useState(false);

  const audition = useAuditionPlayer();

  const currentPreset = useMemo(
    () => allPresets.find((p) => p.id === selectedPresetId) || FACTORY_PRESETS[0],
    [allPresets, selectedPresetId]
  );

  // Subscribe to engine status & active notes
  useEffect(() => {
    const unsubStatus = synthEngine.onStatusChange((status, err) => {
      setEngineStatus(status);
      setEngineError(err ?? null);
    });
    const unsubNotes = synthEngine.onActiveNotesChange((notes) => {
      setActiveNotes(notes);
    });
    const unsubClock = drumMachine.onStep((step, _drumsOn, seqOn) => {
      setSeqCurrentStep(step);
      setSeqIsPlaying(seqOn);
    });
    return () => {
      unsubStatus();
      unsubNotes();
      unsubClock();
    };
  }, []);

  // Sync sequencer step edits to Master Clock engine
  useEffect(() => {
    drumMachine.setSeqSteps(seqSteps);
  }, [seqSteps]);

  // Step-record pitch from keyboard or Arturia KeyLab when a step is armed
  useEffect(() => {
    if (selectedSeqStep === null || seqIsPlaying || activeNotes.length === 0) return;
    const latestNote = activeNotes[activeNotes.length - 1];
    setSeqSteps((prev) =>
      prev.map((s, i) => (i === selectedSeqStep ? { ...s, note: latestNote, active: true } : s))
    );
    setSelectedSeqStep((idx) => (idx === null ? null : (idx + 1) % 16));
  }, [activeNotes, selectedSeqStep, seqIsPlaying]);

  // Load community patches
  useEffect(() => {
    void patchRepository.getPatches().then(setCommunityPatches);
  }, []);

  // Sync URL query params debounced
  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncUrlWithParams(params);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [params]);

  // Sync initial Synth 2 preset into Faust engine when DSP reaches ready
  useEffect(() => {
    if (engineStatus === 'ready') {
      synthEngine.applyParams(synthSlots[1].params, true, 1);
      synthEngine.applyParams(synthSlots[2].params, true, 2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engineStatus]);

  const handleSwitchSynth = useCallback((nextId: SynthId) => {
    setActiveSynthId(nextId);
    synthEngine.setActiveSynthId(nextId);
  }, []);

  const updateParam = useCallback(
    <K extends SynthParamKey>(key: K, value: number) => {
      setSynthSlots((prev) => {
        const slot = prev[activeSynthId];
        if (slot.params[key] === value) return prev;
        return {
          ...prev,
          [activeSynthId]: {
            ...slot,
            params: { ...slot.params, [key]: value },
          },
        };
      });
      synthEngine.setParam(key, value, false, activeSynthId);
    },
    [activeSynthId]
  );

  useEffect(() => {
    if (!lfoBpmSync) return;
    const div = SYNC_DIVISIONS.find((d) => d.label === lfoSyncDiv) || SYNC_DIVISIONS[3];
    const hz = Math.min(30, Math.max(0.1, bpm / (60 * div.beats)));
    updateParam('lfoRate', Number(hz.toFixed(2)));
  }, [lfoBpmSync, lfoSyncDiv, bpm, updateParam]);

  useEffect(() => {
    if (!delayBpmSync) return;
    const div = SYNC_DIVISIONS.find((d) => d.label === delaySyncDiv) || SYNC_DIVISIONS[4];
    const sec = Math.min(1.2, Math.max(0.02, (60 / bpm) * div.beats));
    updateParam('delayTime', Number(sec.toFixed(3)));
  }, [delayBpmSync, delaySyncDiv, bpm, updateParam]);

  const loadPreset = useCallback(
    (preset: SynthPreset) => {
      audition.stop();
      setSourceCommunityPatch(null);
      setSynthSlots((prev) => ({
        ...prev,
        [activeSynthId]: {
          presetId: preset.id,
          params: { ...preset.params },
          baseline: { ...preset.params },
        },
      }));
      synthEngine.applyParams(preset.params, true, activeSynthId);
    },
    [audition, activeSynthId]
  );

  const stepPreset = useCallback(
    (dir: -1 | 1) => {
      const idx = allPresets.findIndex((p) => p.id === selectedPresetId);
      const nextIdx = (idx + dir + allPresets.length) % allPresets.length;
      loadPreset(allPresets[nextIdx]);
    },
    [allPresets, selectedPresetId, loadPreset]
  );

  const midiStatus = useWebMIDI({
    onCutoffChange: useCallback((hz: number) => updateParam('cutoff', hz), [updateParam]),
    onPitchBendChange: setPitchBend,
    onModWheelChange: setModWheel,
  });

  const handleCopyShareLink = async () => {
    syncUrlWithParams(params);
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveLocalPreset = () => {
    const name = window.prompt('Save preset to browser storage as:', `${currentPreset.name} Mod`);
    if (!name || !name.trim()) return;
    const newPreset: SynthPreset = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      category: currentPreset.category,
      description: 'Saved user preset',
      params: { ...params },
      auditionPattern: currentPreset.auditionPattern,
    };
    const next = [...userPresets, newPreset];
    setUserPresets(next);
    try {
      localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSynthSlots((prev) => ({
      ...prev,
      [activeSynthId]: {
        ...prev[activeSynthId],
        presetId: newPreset.id,
        baseline: { ...params },
      },
    }));
  };

  const isUserPresetSelected = userPresets.some((p) => p.id === selectedPresetId);

  const handleDeleteLocalPreset = () => {
    if (!isUserPresetSelected) return;
    if (!window.confirm(`Delete saved preset "${currentPreset.name}"?`)) return;
    const next = userPresets.filter((p) => p.id !== selectedPresetId);
    setUserPresets(next);
    try {
      localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    loadPreset(FACTORY_PRESETS[0]);
  };

  const handleVotePatch = async (patchId: string) => {
    try {
      await patchRepository.votePatch(patchId);
      const refreshed = await patchRepository.getPatches();
      setCommunityPatches(refreshed);
    } catch {
      // ignore
    }
  };

  const handleLoadCommunityPatch = useCallback(
    (patch: CommunityPatch) => {
      audition.stop();
      setAuditioningCommunityPatchId(null);
      const normalizedParams: SynthParams = { ...DEFAULT_SYNTH_PARAMS, ...patch.params };
      setSourceCommunityPatch({ id: patch.id, name: patch.name, author: patch.author });
      setSynthSlots((prev) => ({
        ...prev,
        [activeSynthId]: {
          ...prev[activeSynthId],
          params: { ...normalizedParams },
          baseline: { ...normalizedParams },
        },
      }));
      synthEngine.applyParams(normalizedParams, true, activeSynthId);
    },
    [audition, activeSynthId]
  );

  const handleAuditionCommunityPatch = useCallback(
    async (patch: CommunityPatch) => {
      if (audition.isPlaying && auditioningCommunityPatchId === patch.id) {
        audition.stop();
        setAuditioningCommunityPatchId(null);
        synthEngine.applyParams(params, true, activeSynthId);
        return;
      }
      audition.stop();
      setAuditioningCommunityPatchId(patch.id);
      const normalizedParams: SynthParams = { ...DEFAULT_SYNTH_PARAMS, ...patch.params };
      await synthEngine.ensureResumed();
      synthEngine.applyParams(normalizedParams, true, activeSynthId);
      const catPreset =
        FACTORY_PRESETS.find((p) => p.category === patch.category) || FACTORY_PRESETS[0];
      await audition.play(catPreset.auditionPattern, catPreset.auditionLengthMs);
    },
    [audition, auditioningCommunityPatchId, params, activeSynthId]
  );

  const wasAuditionPlayingRef = useRef(false);

  useEffect(() => {
    if (wasAuditionPlayingRef.current && !audition.isPlaying && auditioningCommunityPatchId !== null) {
      setAuditioningCommunityPatchId(null);
      synthEngine.applyParams(params, true, activeSynthId);
    }
    wasAuditionPlayingRef.current = audition.isPlaying;
  }, [audition.isPlaying, auditioningCommunityPatchId, params, activeSynthId]);

  useEffect(() => {
    const shortId = getShortPatchIdFromLocation();
    if (!shortId) return;
    let cancelled = false;
    void patchRepository.getPatchById(shortId).then((patch) => {
      if (!cancelled && patch) {
        handleLoadCommunityPatch(patch);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const isMidiActiveRecently = Date.now() - midiStatus.lastActivityAt < 350;

  return (
    <div className="min-h-screen w-full bg-[radial-gradient(ellipse_at_35%_20%,#171A20_0%,#0B0D10_55%,#050608_100%)] flex flex-col">
      <SiteNavBar route={route} onNavigate={navigate} />

      {route === 'home' && <HomePage onNavigate={navigate} />}
      {route === 'model-2d-manual' && <Model2DManualPage onNavigate={navigate} />}
      {route === 'model-2d-architecture' && <Model2DArchPage onNavigate={navigate} />}
      {route === 'resources' && <ResourcesPage onNavigate={navigate} />}
      {route === 'legal' && <LegalPage onNavigate={navigate} />}

      {route === 'model-2d' && (
        <div className="flex-1 px-2 py-2 sm:px-5 sm:py-3 flex flex-col items-center justify-center">
          {/* Hardware Synth Enclosure with Dark Walnut Side Cheeks & 3D Studio Desk Shadow */}
          <div className="relative flex w-full max-w-[1440px] min-w-0 items-stretch rounded-2xl shadow-[0_42px_90px_-12px_rgba(0,0,0,0.98),24px_34px_55px_rgba(0,0,0,0.88),0_2px_0_rgba(255,255,255,0.1)]">
        {/* Left Walnut Wood Cheek */}
        <div className="hidden md:block w-5 lg:w-7 shrink-0 rounded-l-2xl walnut-cheek border-r border-black/80 border-b-[5px] border-b-[#1D1008]" />

        {/* Main Matte Charcoal Anodized Aluminum Chassis */}
        <main className="chassis-grain min-w-0 w-full flex-1 overflow-hidden rounded-2xl md:rounded-none px-2.5 py-2.5 sm:px-4 sm:py-3 ring-1 ring-white/12 border-b-[5px] border-b-[#0B0D10] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
          {/* TOP HARDWARE HEADER BAR */}
          <header className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            {/* Brand + Power / Engine Status */}
            <div className="flex items-center gap-3">
              <img
                src={synthDepotLogo}
                alt="SynthDepot"
                className="mr-2 h-8 w-8 rounded-lg object-cover ring-1 ring-white/15 shadow-md"
              />

              {/* Audio Engine Power Pill */}
              <button
                type="button"
                onClick={() => void synthEngine.ensureResumed()}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  engineStatus === 'ready'
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40'
                    : engineStatus === 'error'
                    ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/50'
                    : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/40 hover:bg-amber-500/25'
                }`}
              >
                <Power className="h-3 w-3" />
                {engineStatus === 'ready'
                  ? 'DSP ONLINE'
                  : engineStatus === 'initializing'
                  ? 'COMPILING...'
                  : engineStatus === 'error'
                  ? 'DSP ERROR'
                  : 'POWER ON'}
              </button>

              {/* Subtle WebMIDI Indicator */}
              {midiStatus.supported && (
                <div
                  title={
                    midiStatus.connectedDevices.length > 0
                      ? `MIDI: ${midiStatus.connectedDevices.join(', ')}`
                      : 'WebMIDI Ready (Connect USB MIDI controller)'
                  }
                  className="hidden sm:flex items-center gap-1.5 rounded-full bg-[#14171A] px-2.5 py-1 font-mono text-[10px] text-[#8E96A3] ring-1 ring-white/10"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isMidiActiveRecently
                        ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]'
                        : midiStatus.connectedDevices.length > 0
                        ? 'bg-emerald-400'
                        : 'bg-[#464C56]'
                    }`}
                  />
                  <span>
                    {midiStatus.connectedDevices.length > 1
                      ? `${midiStatus.connectedDevices.length} MIDI`
                      : midiStatus.connectedDevices.length === 1
                      ? midiStatus.connectedDevices[0].slice(0, 16)
                      : 'MIDI'}
                  </span>
                </div>
              )}
            </div>

            {/* RIGHT ACTION CONTROLS: Rec, Share, Submit, Community, Learn, Version */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsRecordOpen(true)}
                title="Record 9:16 Short or 16:9 Social Video"
                className="flex items-center gap-1 rounded-lg bg-[#252A30] px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/15 cursor-pointer"
              >
                <Video className="h-3.5 w-3.5" />
                <span>Rec</span>
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                title="Copy shareable patch URL"
                className="flex items-center gap-1 rounded-lg bg-[#252A30] px-2.5 py-1.5 text-xs font-semibold text-[#C5CCD6] ring-1 ring-white/10 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{copiedLink ? 'Copied!' : 'Share'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsSubmitOpen(true)}
                className="flex items-center gap-1 rounded-lg bg-[#252A30] px-2.5 py-1.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30 hover:bg-amber-500/15 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Submit Your Sound</span>
              </button>

              <button
                type="button"
                onClick={() => setIsCommunityOpen(true)}
                className="flex items-center gap-1 rounded-lg bg-[#1976D2] px-2.5 py-1.5 text-xs font-bold text-white shadow hover:bg-[#1E88E5] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Community Patches</span>
              </button>

              <button
                type="button"
                onClick={() => setLearnMode((m) => !m)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  learnMode
                    ? 'bg-amber-400 text-[#111316] shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                    : 'bg-[#252A30] text-[#9AA2AE] ring-1 ring-white/10 hover:text-white'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Learn</span>
              </button>

              <span
                title="Current MODEL 2D WASM build version"
                className="px-1 font-mono text-[10px] font-semibold tracking-wider text-[#8E96A3]"
              >
                {__APP_VERSION__}
              </span>
            </div>
          </header>

          {/* Engine Error Banner if any */}
          {engineError && (
            <div className="mb-3 rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-300 ring-1 ring-rose-500/40">
              DSP Compilation Error: {engineError}
            </div>
          )}

          {/* BEGINNER LEARN MODE BANNER */}
          {learnMode && (
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-amber-500/12 px-3.5 py-2 ring-1 ring-amber-400/40">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
              <div className="text-xs">
                {learnHover ? (
                  <>
                    <strong className="text-amber-300">{learnHover.title}: </strong>
                    <span className="text-[#E6E8EB]">{learnHover.description}</span>
                  </>
                ) : (
                  <span className="text-amber-200/90">
                    <strong>Learn Mode Active:</strong> Hover or touch any knob, switch, or visualizer to see what it does acoustically.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* MOBILE-ONLY MODULE TAB BAR (< 768px) for instant zero-scroll playability */}
          <div className="mb-3 grid grid-cols-7 md:hidden gap-1 rounded-xl bg-[#14171A] p-1 ring-1 ring-white/10">
            {[
              { id: 'filter', label: 'Filter', color: '#9E2A55' },
              { id: 'osc', label: 'Osc', color: '#15607A' },
              { id: 'env', label: 'Env', color: '#C6831E' },
              { id: 'lfo', label: 'LFO', color: '#1976D2' },
              { id: 'mix', label: 'Mix', color: '#4E7A27' },
              { id: 'fx', label: 'FX', color: '#1976D2' },
              { id: 'all', label: 'All', color: '#464C56' },
            ].map((tab) => {
              const active = mobileModule === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMobileModule(tab.id as typeof mobileModule)}
                  style={active ? { backgroundColor: tab.color } : undefined}
                  className={`rounded-lg px-1 py-1.5 font-mono text-[10px] font-bold uppercase tracking-tight transition-all cursor-pointer ${
                    active ? 'text-white shadow' : 'text-[#8E96A3] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* LEFT-TO-RIGHT SIGNAL FLOW RAILS */}
          {/* [ Controllers / LFO ] -> [ Oscillators ] -> [ Mixer ] -> [ Ladder Filter ] -> [ Envelopes ] -> [ Effects & Master ] */}
          <div className="relative grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12">
            {/* 1. CONTROLLERS / LFO (Blue #21679E) */}
            <ModuleRail
              title="Controllers / LFO"
              accent="blue"
              icon={<LfoGlyph className="h-4 w-6" />}
              badge={params.duophonic > 0.5 ? 'DUO' : 'MONO'}
              className={`xl:col-span-2 ${mobileModule === 'lfo' || mobileModule === 'all' ? 'flex' : 'hidden md:flex'}`}
            >
              <div className="flex items-center justify-around gap-2">
                <RockerSwitch
                  label="Voice Mode"
                  offLabel="MONO"
                  onLabel="DUO"
                  checked={params.duophonic > 0.5}
                  accent="blue"
                  onChange={(v) => updateParam('duophonic', v ? 1 : 0)}
                  learnInfo={LEARN_TOOLTIPS.duophonic}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RockerSwitch
                  label="Legato"
                  checked={params.legato > 0.5}
                  accent="blue"
                  onChange={(v) => updateParam('legato', v ? 1 : 0)}
                  learnInfo={LEARN_TOOLTIPS.legato}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
              </div>

              <div className="flex items-center justify-around gap-2">
                <RotaryKnob
                  label="Glide"
                  value={params.glide}
                  defaultValue={DEFAULT_SYNTH_PARAMS.glide}
                  min={0}
                  max={0.35}
                  step={0.002}
                  accent="blue"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 1000)}ms`}
                  onChange={(v) => updateParam('glide', v)}
                  learnInfo={LEARN_TOOLTIPS.glide}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label="LFO Rate"
                  value={params.lfoRate}
                  defaultValue={DEFAULT_SYNTH_PARAMS.lfoRate}
                  min={0.1}
                  max={30}
                  scale="log"
                  accent="blue"
                  size="sm"
                  formatValue={(v) => (lfoBpmSync ? lfoSyncDiv : `${v.toFixed(1)}Hz`)}
                  onChange={(v) => {
                    if (lfoBpmSync) setLfoBpmSync(false);
                    updateParam('lfoRate', v);
                  }}
                  learnInfo={LEARN_TOOLTIPS.lfoRate}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
              </div>

              <div
                onMouseEnter={() => learnMode && setLearnHover(LEARN_TOOLTIPS.lfoBpmSync)}
                onMouseLeave={() => learnMode && setLearnHover(null)}
                className="flex items-center justify-between gap-1.5 rounded-lg bg-[#0F1216] px-2 py-1 ring-1 ring-white/10"
              >
                <button
                  type="button"
                  onClick={() => setLfoBpmSync((s) => !s)}
                  title="Sync LFO Rate to Master Clock BPM"
                  className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider cursor-pointer ${
                    lfoBpmSync ? 'bg-[#1976D2] text-white' : 'bg-[#1C2128] text-[#8E96A3] hover:text-white'
                  }`}
                >
                  {lfoBpmSync ? 'LFO BPM ✓' : 'LFO Sync'}
                </button>
                <select
                  value={lfoSyncDiv}
                  onChange={(e) => {
                    setLfoSyncDiv(e.target.value);
                    setLfoBpmSync(true);
                  }}
                  aria-label="LFO BPM Division"
                  className="bg-transparent font-mono text-[10px] font-bold text-[#93C5FD] focus:outline-none cursor-pointer"
                >
                  {SYNC_DIVISIONS.map((d) => (
                    <option key={d.label} value={d.label} className="bg-[#1B1F24] text-white">
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <SegmentedSelector
                label="LFO Shape"
                value={Math.round(params.lfoWave)}
                options={LFO_WAVE_OPTIONS}
                accent="blue"
                onChange={(v) => updateParam('lfoWave', v)}
                learnInfo={LEARN_TOOLTIPS.lfoWave}
                learnMode={learnMode}
                onLearnHover={setLearnHover}
              />

              <RockerSwitch
                label="LFO Key-Reset"
                offLabel="FREE"
                onLabel="SYNC"
                checked={params.lfoKeyReset > 0.5}
                accent="blue"
                onChange={(v) => updateParam('lfoKeyReset', v ? 1 : 0)}
                learnInfo={LEARN_TOOLTIPS.lfoKeyReset}
                learnMode={learnMode}
                onLearnHover={setLearnHover}
              />

              <div className="flex items-center justify-around gap-2">
                <RotaryKnob
                  label="LFO → Pitch"
                  value={params.lfoPitchAmt}
                  defaultValue={DEFAULT_SYNTH_PARAMS.lfoPitchAmt}
                  min={0}
                  max={1}
                  accent="blue"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('lfoPitchAmt', v)}
                  learnInfo={LEARN_TOOLTIPS.lfoPitchAmt}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label="LFO → Filter"
                  value={params.lfoFilterAmt}
                  defaultValue={DEFAULT_SYNTH_PARAMS.lfoFilterAmt}
                  min={0}
                  max={1}
                  accent="blue"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('lfoFilterAmt', v)}
                  learnInfo={LEARN_TOOLTIPS.lfoFilterAmt}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
              </div>
            </ModuleRail>

            {/* 2. OSCILLATORS 1 & 2 (Teal #1B6B85) + PRESETS & RIFF (Mustard #C6831E) */}
            <div className="xl:col-span-3 flex flex-col gap-2">
              <ModuleRail
                title="Oscillators"
                accent="teal"
                icon={<SawGlyph className="h-4 w-6" />}
                badge="POLYBLEP"
                className={`flex-1 ${mobileModule === 'osc' || mobileModule === 'all' ? 'flex' : 'hidden md:flex'}`}
              >
                {/* OSC 1 */}
                <div className="rounded-lg bg-black/20 p-2 ring-1 ring-white/15 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-widest text-sky-400">
                      OSC 1
                    </span>
                    <div className="w-40">
                      <SegmentedSelector
                        label=""
                        value={Math.round(params.osc1Wave)}
                        options={WAVE_OPTIONS}
                        accent="teal"
                        onChange={(v) => updateParam('osc1Wave', v)}
                        learnInfo={LEARN_TOOLTIPS.osc1Wave}
                        learnMode={learnMode}
                        onLearnHover={setLearnHover}
                      />
                    </div>
                  </div>
                  <SegmentedSelector
                    label=""
                    value={Math.round(params.osc1Range)}
                    options={RANGE_OPTIONS}
                    accent="teal"
                    onChange={(v) => updateParam('osc1Range', v)}
                    learnInfo={LEARN_TOOLTIPS.osc1Range}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                  <div className="pt-1 grid grid-cols-3 gap-1 place-items-center">
                    <RotaryKnob
                      label="Tune"
                      value={params.osc1Tune}
                      defaultValue={DEFAULT_SYNTH_PARAMS.osc1Tune}
                      min={-7}
                      max={7}
                      step={0.01}
                      bipolar
                      accent="teal"
                      size="sm"
                      formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}st`}
                      onChange={(v) => updateParam('osc1Tune', v)}
                      learnInfo={LEARN_TOOLTIPS.osc1Tune}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                    <RotaryKnob
                      label="Pulse Width"
                      value={params.osc1PW}
                      defaultValue={DEFAULT_SYNTH_PARAMS.osc1PW}
                      min={0.05}
                      max={0.95}
                      accent="teal"
                      size="sm"
                      formatValue={(v) => `${Math.round(v * 100)}%`}
                      onChange={(v) => updateParam('osc1PW', v)}
                      learnInfo={LEARN_TOOLTIPS.osc1PW}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                    <div aria-hidden="true" />
                  </div>
                </div>

                {/* OSC 2 */}
                <div className="rounded-lg bg-black/20 p-2 ring-1 ring-white/15 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-widest text-sky-400">
                      OSC 2
                    </span>
                    <div className="w-40">
                      <SegmentedSelector
                        label=""
                        value={Math.round(params.osc2Wave)}
                        options={WAVE_OPTIONS}
                        accent="teal"
                        onChange={(v) => updateParam('osc2Wave', v)}
                        learnInfo={LEARN_TOOLTIPS.osc2Wave}
                        learnMode={learnMode}
                        onLearnHover={setLearnHover}
                      />
                    </div>
                  </div>
                  <SegmentedSelector
                    label=""
                    value={Math.round(params.osc2Range)}
                    options={RANGE_OPTIONS}
                    accent="teal"
                    onChange={(v) => updateParam('osc2Range', v)}
                    learnInfo={LEARN_TOOLTIPS.osc2Range}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                  <div className="pt-1 grid grid-cols-3 gap-1 place-items-center">
                    <RotaryKnob
                      label="Fine Tune"
                      value={params.osc2Tune}
                      defaultValue={DEFAULT_SYNTH_PARAMS.osc2Tune}
                      min={-7}
                      max={7}
                      step={0.01}
                      bipolar
                      accent="teal"
                      size="sm"
                      formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}st`}
                      onChange={(v) => updateParam('osc2Tune', v)}
                      learnInfo={LEARN_TOOLTIPS.osc2Tune}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                    <RotaryKnob
                      label="Pulse Width"
                      value={params.osc2PW}
                      defaultValue={DEFAULT_SYNTH_PARAMS.osc2PW}
                      min={0.05}
                      max={0.95}
                      accent="teal"
                      size="sm"
                      formatValue={(v) => `${Math.round(v * 100)}%`}
                      onChange={(v) => updateParam('osc2PW', v)}
                      learnInfo={LEARN_TOOLTIPS.osc2PW}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                    <RockerSwitch
                      label="Hard Sync"
                      offLabel="OFF"
                      onLabel="SYNC"
                      checked={params.oscSync > 0.5}
                      accent="teal"
                      onChange={(v) => updateParam('oscSync', v ? 1 : 0)}
                      learnInfo={LEARN_TOOLTIPS.oscSync}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                  </div>
                </div>
              </ModuleRail>

              {/* MUSTARD YELLOW PRESETS & AUDITION RIFF PANEL */}
              <ModuleRail
                title="Presets & Riff"
                accent="mustard"
                icon={<Play className="h-3.5 w-3.5" />}
                badge="AUDITION"
                className="flex"
              >
                <div
                  onMouseEnter={() => learnMode && setLearnHover(LEARN_TOOLTIPS.presetsRiff)}
                  onMouseLeave={() => learnMode && setLearnHover(null)}
                  className="flex flex-col gap-2"
                >
                <div className="flex items-center gap-1 rounded-lg bg-[#14171A] p-1 ring-1 ring-white/15">
                  <button
                    type="button"
                    aria-label="Previous Preset"
                    onClick={() => stepPreset(-1)}
                    className="rounded p-1 text-[#9AA2AE] hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>

                  <select
                    value={selectedPresetId}
                    onChange={(e) => {
                      const found = allPresets.find((p) => p.id === e.target.value);
                      if (found) loadPreset(found);
                      e.currentTarget.blur();
                    }}
                    aria-label="Select Factory Preset"
                    className="min-w-0 flex-1 truncate bg-transparent px-1 py-0.5 font-mono text-[11px] font-semibold text-[#F3E9D2] focus:outline-none cursor-pointer"
                  >
                    {(['Bass', 'Lead', 'Brass', 'Synth', 'FX'] as const).map((cat) => (
                      <optgroup key={cat} label={`── ${cat} ──`} className="bg-[#1B1F24] text-amber-300">
                        {FACTORY_PRESETS.filter((p) => p.category === cat).map((p) => (
                          <option key={p.id} value={p.id} className="bg-[#1B1F24] text-white">
                            [{p.category}] {p.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    {userPresets.length > 0 && (
                      <optgroup label="Saved User Presets" className="bg-[#1B1F24] text-white">
                        {userPresets.map((p) => (
                          <option key={p.id} value={p.id}>
                            ★ {p.name}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>

                  <button
                    type="button"
                    aria-label="Next Preset"
                    onClick={() => stepPreset(1)}
                    className="rounded p-1 text-[#9AA2AE] hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveLocalPreset}
                    title="Save preset to browser"
                    className="rounded p-1 text-[#C5CCD6] hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                  </button>

                  {isUserPresetSelected && (
                    <button
                      type="button"
                      aria-label="Delete Saved Preset"
                      title={`Delete "${currentPreset.name}"`}
                      onClick={handleDeleteLocalPreset}
                      className="rounded p-1 text-rose-400 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (audition.isPlaying) {
                        audition.stop();
                      } else {
                        void audition.play(currentPreset.auditionPattern, currentPreset.auditionLengthMs);
                      }
                    }}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      audition.isPlaying
                        ? 'bg-rose-600 text-white shadow-[0_0_12px_rgba(225,29,72,0.5)]'
                        : 'bg-[#14171A] text-amber-200 ring-1 ring-white/20 hover:bg-black/60 hover:text-white'
                    }`}
                  >
                    {audition.isPlaying ? (
                      <>
                        <Square className="h-3 w-3 fill-current" /> Stop
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" /> Play Riff
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    title={audition.loop ? 'Loop Locked ON (click to disable)' : 'Loop Riff Continuously'}
                    aria-pressed={audition.loop}
                    onClick={() => audition.setLoop(!audition.loop)}
                    className={`flex items-center gap-1 rounded-lg px-2 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      audition.loop
                        ? 'bg-[#1976D2] text-white shadow-[0_0_10px_rgba(25,118,210,0.55)] ring-1 ring-[#64B5F6]/50'
                        : 'bg-[#14171A] text-[#9AA2AE] ring-1 ring-white/15 hover:text-white'
                    }`}
                  >
                    <Repeat className="h-3 w-3" />
                    <span>Loop</span>
                  </button>

                  <div
                    title="Riff Speed (double-click to reset 1.0x)"
                    onDoubleClick={() => audition.setSpeed(1.0)}
                    className="flex flex-1 items-center justify-end gap-1 rounded-lg bg-[#14171A] px-2 py-1 ring-1 ring-white/15"
                  >
                    <input
                      type="range"
                      min={0.5}
                      max={2.0}
                      step={0.05}
                      value={audition.speed}
                      onChange={(e) => audition.setSpeed(Number(e.target.value))}
                      aria-label="Riff Speed"
                      className="w-12 accent-amber-400 cursor-pointer"
                    />
                    <span className="w-8 text-right font-mono text-[10px] font-bold text-[#F3E9D2]">
                      {audition.speed.toFixed(2)}×
                    </span>
                  </div>
                </div>
                </div>
              </ModuleRail>
            </div>

            {/* 3. MIXER (Olive #5D872C) */}
            <ModuleRail
              title="Mixer"
              accent="olive"
              icon={<MixerGlyph className="h-4 w-5" />}
              className={`xl:col-span-1 ${mobileModule === 'mix' || mobileModule === 'all' ? 'flex' : 'hidden md:flex'}`}
            >
              <div className="grid grid-cols-2 xl:grid-cols-1 gap-2 place-items-center">
                <RotaryKnob
                  label="Osc 1"
                  value={params.osc1Level}
                  defaultValue={DEFAULT_SYNTH_PARAMS.osc1Level}
                  min={0}
                  max={1}
                  accent="olive"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('osc1Level', v)}
                  learnInfo={LEARN_TOOLTIPS.osc1Level}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label="Osc 2"
                  value={params.osc2Level}
                  defaultValue={DEFAULT_SYNTH_PARAMS.osc2Level}
                  min={0}
                  max={1}
                  accent="olive"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('osc2Level', v)}
                  learnInfo={LEARN_TOOLTIPS.osc2Level}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label="Sub (-1 Oct)"
                  value={params.subLevel}
                  defaultValue={DEFAULT_SYNTH_PARAMS.subLevel}
                  min={0}
                  max={1}
                  accent="olive"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('subLevel', v)}
                  learnInfo={LEARN_TOOLTIPS.subLevel}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label="Noise"
                  value={params.noiseLevel}
                  defaultValue={DEFAULT_SYNTH_PARAMS.noiseLevel}
                  min={0}
                  max={1}
                  accent="olive"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('noiseLevel', v)}
                  learnInfo={LEARN_TOOLTIPS.noiseLevel}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
              </div>
              <RockerSwitch
                label="Noise Color"
                offLabel="WHT"
                onLabel="PNK"
                checked={params.noiseType > 0.5}
                accent="olive"
                onChange={(v) => updateParam('noiseType', v ? 1 : 0)}
                learnInfo={LEARN_TOOLTIPS.noiseType}
                learnMode={learnMode}
                onLearnHover={setLearnHover}
              />
            </ModuleRail>

            {/* 4. LADDER FILTER (Crimson #A82E5B) */}
            <ModuleRail
              title="Ladder Filter"
              accent="crimson"
              icon={<FilterSlopeGlyph className="h-4 w-6" />}
              badge={params.filterMode > 0.5 ? '303 DIODE' : '24dB MOOG'}
              className={`xl:col-span-2 ${mobileModule === 'filter' || mobileModule === 'all' ? 'flex' : 'hidden md:flex'}`}
            >
              <div className="flex flex-col gap-2">
                <FilterCurveDisplay
                  cutoff={params.cutoff}
                  resonance={params.resonance}
                  contour={params.filterContour}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />

                <div className="grid grid-cols-2 gap-x-2 gap-y-2 items-center">
                  {/* Row 1 Left: Cutoff (XL) */}
                  <div className="justify-self-start">
                    <RotaryKnob
                      label="Cutoff"
                      value={params.cutoff}
                      defaultValue={DEFAULT_SYNTH_PARAMS.cutoff}
                      min={20}
                      max={20000}
                      scale="log"
                      accent="crimson"
                      size="xl"
                      coloredCap
                      formatValue={(v) => (v >= 1000 ? `${(v / 1000).toFixed(2)}kHz` : `${Math.round(v)}Hz`)}
                      onChange={(v) => updateParam('cutoff', v)}
                      learnInfo={LEARN_TOOLTIPS.cutoff}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                  </div>
                  {/* Row 1 Right: Resonance */}
                  <div className="justify-self-end">
                    <RotaryKnob
                      label="Resonance"
                      value={params.resonance}
                      defaultValue={DEFAULT_SYNTH_PARAMS.resonance}
                      min={0}
                      max={1}
                      accent="crimson"
                      size="sm"
                      formatValue={(v) => `${Math.round(v * 100)}%`}
                      onChange={(v) => updateParam('resonance', v)}
                      learnInfo={LEARN_TOOLTIPS.resonance}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                  </div>

                  {/* Row 2 Left: Filter Type */}
                  <div className="justify-self-start">
                    <RockerSwitch
                      label="Filter Type"
                      offLabel="24dB"
                      onLabel="303"
                      checked={params.filterMode > 0.5}
                      accent="crimson"
                      onChange={(v) => updateParam('filterMode', v ? 1 : 0)}
                      learnInfo={LEARN_TOOLTIPS.filterMode}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                  </div>
                  {/* Row 2 Right: Contour */}
                  <div className="justify-self-end">
                    <RotaryKnob
                      label="Contour"
                      value={params.filterContour}
                      defaultValue={DEFAULT_SYNTH_PARAMS.filterContour}
                      min={-1}
                      max={1}
                      bipolar
                      accent="crimson"
                      size="sm"
                      formatValue={(v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`}
                      onChange={(v) => updateParam('filterContour', v)}
                      learnInfo={LEARN_TOOLTIPS.filterContour}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                  </div>

                  {/* Row 3 Left: Key Track (label below to align with Vel→Filt) */}
                  <div className="flex flex-col items-center self-end justify-self-start">
                    <div className="w-24">
                      <SegmentedSelector
                        label=""
                        value={params.keyTrack}
                        options={KEYTRACK_OPTIONS}
                        accent="crimson"
                        onChange={(v) => updateParam('keyTrack', v)}
                        learnInfo={LEARN_TOOLTIPS.keyTrack}
                        learnMode={learnMode}
                        onLearnHover={setLearnHover}
                      />
                    </div>
                    <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.09em] text-white/90 drop-shadow-sm text-center leading-tight">
                      Key Track
                    </span>
                  </div>
                  {/* Row 3 Right: Vel→Filt */}
                  <div className="self-end justify-self-end">
                    <RotaryKnob
                      label="Vel→Filt"
                      value={params.velFilterAmt}
                      defaultValue={DEFAULT_SYNTH_PARAMS.velFilterAmt}
                      min={0}
                      max={1}
                      accent="crimson"
                      size="sm"
                      formatValue={(v) => `${Math.round(v * 100)}%`}
                      onChange={(v) => updateParam('velFilterAmt', v)}
                      learnInfo={LEARN_TOOLTIPS.velFilterAmt}
                      learnMode={learnMode}
                      onLearnHover={setLearnHover}
                    />
                  </div>
                </div>
              </div>

              {/* Deeply Stamped / Debossed Metal Faceplate Branding (100% Transparent Background) */}
              <div className="flex flex-1 items-center justify-start select-none">
                <svg
                  viewBox="0 0 185 48"
                  className="w-full h-auto max-h-[76px] overflow-visible pointer-events-none"
                  role="img"
                  aria-label="MODEL 2D"
                >
                  <defs>
                    {/* Recessed floor gradient: darkest at top-left (blocked light), catching subtle bounce at bottom-right */}
                    <linearGradient id="model2d-recess-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#140108" stopOpacity="0.82" />
                      <stop offset="55%" stopColor="#2A0412" stopOpacity="0.72" />
                      <stop offset="100%" stopColor="#5E102C" stopOpacity="0.58" />
                    </linearGradient>

                    <filter id="model2d-deep-deboss" x="-15%" y="-15%" width="130%" height="130%">
                      {/* 1. Crisp bottom-right catch-light rim on the metal surface outside the stamp */}
                      <feOffset in="SourceAlpha" dx="1.4" dy="1.6" result="rimOffset" />
                      <feFlood floodColor="#FFD6E7" floodOpacity="0.46" result="rimColor" />
                      <feComposite in="rimColor" in2="rimOffset" operator="in" result="rimLight" />

                      {/* 2. Soft dark ambient lip around the carved edge */}
                      <feOffset in="SourceAlpha" dx="-0.8" dy="-0.8" result="edgeOffset" />
                      <feFlood floodColor="#100005" floodOpacity="0.65" result="edgeColor" />
                      <feComposite in="edgeColor" in2="edgeOffset" operator="in" result="outerEdge" />

                      {/* 3. Deep 3D inner wall shadow inside top-left of every letterform */}
                      <feOffset in="SourceAlpha" dx="3" dy="3.5" result="innerOffset" />
                      <feGaussianBlur in="innerOffset" stdDeviation="2.1" result="innerBlur" />
                      <feComposite in="SourceAlpha" in2="innerBlur" operator="out" result="innerMask" />
                      <feFlood floodColor="#090003" floodOpacity="0.96" result="innerShadowColor" />
                      <feComposite in="innerShadowColor" in2="innerMask" operator="in" result="innerShadow" />

                      <feMerge>
                        <feMergeNode in="rimLight" />
                        <feMergeNode in="outerEdge" />
                        <feMergeNode in="SourceGraphic" />
                        <feMergeNode in="innerShadow" />
                      </feMerge>
                    </filter>
                  </defs>
                  <text
                    x="2"
                    y="38"
                    textAnchor="start"
                    fill="url(#model2d-recess-grad)"
                    filter="url(#model2d-deep-deboss)"
                    style={{
                      fontFamily: "Impact, 'Haettenschweiler', 'Arial Narrow Bold', sans-serif",
                      fontSize: '44px',
                      fontWeight: 900,
                      letterSpacing: '1.2px',
                    }}
                  >
                    MODEL 2D
                  </text>
                </svg>
              </div>
            </ModuleRail>

            {/* 5. ENVELOPES (Amber #CF8A1E) */}
            <ModuleRail
              title="Envelopes"
              accent="amber"
              icon={<EnvelopeGlyph className="h-4 w-6" />}
              badge="DUAL ADSR"
              className={`xl:col-span-2 ${mobileModule === 'env' || mobileModule === 'all' ? 'flex' : 'hidden md:flex'}`}
            >
              {/* Filter Contour ADSR */}
              <div className="rounded-lg bg-black/20 p-2 ring-1 ring-white/15">
                <div className="mb-1.5 font-mono text-[9px] font-bold uppercase tracking-widest text-amber-400">
                  Filter Contour
                </div>
                <div className="grid grid-cols-2 gap-y-2 place-items-center">
                  <RotaryKnob
                    label="Attack"
                    value={params.filterA}
                    defaultValue={DEFAULT_SYNTH_PARAMS.filterA}
                    min={0.001}
                    max={4.0}
                    scale="log"
                    accent="amber"
                    size="sm"
                    formatValue={(v) => (v < 0.1 ? `${Math.round(v * 1000)}ms` : `${v.toFixed(2)}s`)}
                    onChange={(v) => updateParam('filterA', v)}
                    learnInfo={LEARN_TOOLTIPS.filterA}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                  <RotaryKnob
                    label="Decay"
                    value={params.filterD}
                    defaultValue={DEFAULT_SYNTH_PARAMS.filterD}
                    min={0.005}
                    max={4.0}
                    scale="log"
                    accent="amber"
                    size="sm"
                    formatValue={(v) => (v < 0.1 ? `${Math.round(v * 1000)}ms` : `${v.toFixed(2)}s`)}
                    onChange={(v) => updateParam('filterD', v)}
                    learnInfo={LEARN_TOOLTIPS.filterD}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                  <RotaryKnob
                    label="Sustain"
                    value={params.filterS}
                    defaultValue={DEFAULT_SYNTH_PARAMS.filterS}
                    min={0}
                    max={1}
                    accent="amber"
                    size="sm"
                    formatValue={(v) => `${Math.round(v * 100)}%`}
                    onChange={(v) => updateParam('filterS', v)}
                    learnInfo={LEARN_TOOLTIPS.filterS}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                  <RotaryKnob
                    label="Release"
                    value={params.filterR}
                    defaultValue={DEFAULT_SYNTH_PARAMS.filterR}
                    min={0.005}
                    max={4.0}
                    scale="log"
                    accent="amber"
                    size="sm"
                    formatValue={(v) => (v < 0.1 ? `${Math.round(v * 1000)}ms` : `${v.toFixed(2)}s`)}
                    onChange={(v) => updateParam('filterR', v)}
                    learnInfo={LEARN_TOOLTIPS.filterR}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                </div>
              </div>

              {/* Loudness (Amp) ADSR */}
              <div className="rounded-lg bg-black/20 p-2 ring-1 ring-white/15">
                <div className="mb-1.5 font-mono text-[9px] font-bold uppercase tracking-widest text-amber-400">
                  Loudness (Amp)
                </div>
                <div className="grid grid-cols-2 gap-y-2 place-items-center">
                  <RotaryKnob
                    label="Attack"
                    value={params.ampA}
                    defaultValue={DEFAULT_SYNTH_PARAMS.ampA}
                    min={0.001}
                    max={4.0}
                    scale="log"
                    accent="amber"
                    size="sm"
                    formatValue={(v) => (v < 0.1 ? `${Math.round(v * 1000)}ms` : `${v.toFixed(2)}s`)}
                    onChange={(v) => updateParam('ampA', v)}
                    learnInfo={LEARN_TOOLTIPS.ampA}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                  <RotaryKnob
                    label="Decay"
                    value={params.ampD}
                    defaultValue={DEFAULT_SYNTH_PARAMS.ampD}
                    min={0.005}
                    max={4.0}
                    scale="log"
                    accent="amber"
                    size="sm"
                    formatValue={(v) => (v < 0.1 ? `${Math.round(v * 1000)}ms` : `${v.toFixed(2)}s`)}
                    onChange={(v) => updateParam('ampD', v)}
                    learnInfo={LEARN_TOOLTIPS.ampD}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                  <RotaryKnob
                    label="Sustain"
                    value={params.ampS}
                    defaultValue={DEFAULT_SYNTH_PARAMS.ampS}
                    min={0}
                    max={1}
                    accent="amber"
                    size="sm"
                    formatValue={(v) => `${Math.round(v * 100)}%`}
                    onChange={(v) => updateParam('ampS', v)}
                    learnInfo={LEARN_TOOLTIPS.ampS}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                  <RotaryKnob
                    label="Release"
                    value={params.ampR}
                    defaultValue={DEFAULT_SYNTH_PARAMS.ampR}
                    min={0.005}
                    max={4.0}
                    scale="log"
                    accent="amber"
                    size="sm"
                    formatValue={(v) => (v < 0.1 ? `${Math.round(v * 1000)}ms` : `${v.toFixed(2)}s`)}
                    onChange={(v) => updateParam('ampR', v)}
                    learnInfo={LEARN_TOOLTIPS.ampR}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                </div>
                <div className="mt-2 pt-2 border-t border-white/10 flex justify-center">
                  <RotaryKnob
                    label="Vel→Amp"
                    value={params.velAmpAmt}
                    defaultValue={DEFAULT_SYNTH_PARAMS.velAmpAmt}
                    min={0}
                    max={1}
                    accent="amber"
                    size="sm"
                    formatValue={(v) => `${Math.round(v * 100)}%`}
                    onChange={(v) => updateParam('velAmpAmt', v)}
                    learnInfo={LEARN_TOOLTIPS.velAmpAmt}
                    learnMode={learnMode}
                    onLearnHover={setLearnHover}
                  />
                </div>
              </div>
            </ModuleRail>

            {/* 6. EFFECTS & MASTER (Blue #21679E) */}
            <ModuleRail
              title="FX & Master"
              accent="blue"
              icon={<SpeakerGlyph className="h-4 w-6" />}
              badge={activeSynthId === 1 ? 'SYNTH 1' : 'SYNTH 2'}
              className={`xl:col-span-2 ${mobileModule === 'fx' || mobileModule === 'all' ? 'flex' : 'hidden md:flex'}`}
            >
              {/* Dual-Synth Selector Toggle (S1 = Sequencer/Bass, S2 = Live Lead) */}
              <div
                onMouseEnter={() => learnMode && setLearnHover(LEARN_TOOLTIPS.synthChannel)}
                onMouseLeave={() => learnMode && setLearnHover(null)}
                className="grid grid-cols-2 gap-1 rounded-lg bg-[#0F1216] p-0.5 ring-1 ring-white/15"
              >
                <button
                  type="button"
                  onClick={() => handleSwitchSynth(1)}
                  className={`rounded-md py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    activeSynthId === 1
                      ? 'bg-[#C4A623] text-[#111316] shadow-[0_0_10px_rgba(196,166,35,0.45)] ring-1 ring-[#FFE66D]/60'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  Synth 1 (Seq)
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchSynth(2)}
                  className={`rounded-md py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    activeSynthId === 2
                      ? 'bg-[#C4A623] text-[#111316] shadow-[0_0_10px_rgba(196,166,35,0.45)] ring-1 ring-[#FFE66D]/60'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  Synth 2 (Lead)
                </button>
              </div>

              <Oscilloscope learnMode={learnMode} onLearnHover={setLearnHover} />

              <div
                onMouseEnter={() => learnMode && setLearnHover(LEARN_TOOLTIPS.delayBpmSync)}
                onMouseLeave={() => learnMode && setLearnHover(null)}
                className="flex items-center justify-between gap-1.5 rounded-lg bg-[#0F1216] px-2 py-1 ring-1 ring-white/10"
              >
                <button
                  type="button"
                  onClick={() => setDelayBpmSync((s) => !s)}
                  title="Sync Tape Delay Time to Master Clock BPM"
                  className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider cursor-pointer ${
                    delayBpmSync ? 'bg-[#1976D2] text-white' : 'bg-[#1C2128] text-[#8E96A3] hover:text-white'
                  }`}
                >
                  {delayBpmSync ? 'DLY BPM ✓' : 'DLY Sync'}
                </button>
                <select
                  value={delaySyncDiv}
                  onChange={(e) => {
                    setDelaySyncDiv(e.target.value);
                    setDelayBpmSync(true);
                  }}
                  aria-label="Delay BPM Division"
                  className="bg-transparent font-mono text-[10px] font-bold text-[#93C5FD] focus:outline-none cursor-pointer"
                >
                  {SYNC_DIVISIONS.slice(1).map((d) => (
                    <option key={d.label} value={d.label} className="bg-[#1B1F24] text-white">
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3-Band OTT Multiband Compressor */}
              <div
                onMouseEnter={() => learnMode && setLearnHover(LEARN_TOOLTIPS.ottAmount)}
                onMouseLeave={() => learnMode && setLearnHover(null)}
                className="flex items-center justify-between gap-2 rounded-lg bg-[#0F1216] px-2 py-1 ring-1 ring-white/10"
              >
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#93C5FD]">
                  OTT
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={params.ottAmount ?? 0}
                  onChange={(e) => updateParam('ottAmount', Number(e.target.value))}
                  aria-label="OTT Multiband Compression"
                  className={`flex-1 min-w-0 cursor-pointer ${
                    (params.ottAmount ?? 0) > 0.01
                      ? 'accent-[#38BDF8]'
                      : 'accent-[#64748B] opacity-75'
                  }`}
                />
                <span
                  className={`w-7 text-right font-mono text-[10px] font-bold ${
                    (params.ottAmount ?? 0) > 0.01 ? 'text-[#93C5FD]' : 'text-[#6E7785]'
                  }`}
                >
                  {(params.ottAmount ?? 0) <= 0.01
                    ? 'OFF'
                    : `${Math.round((params.ottAmount ?? 0) * 100)}%`}
                </span>
              </div>

              <div className="rounded-lg bg-black/20 p-2 ring-1 ring-white/15 space-y-2 mt-auto">
                <div className="grid grid-cols-2 gap-y-2 place-items-center">
                  <RotaryKnob
                    label="Delay Time"
                  value={params.delayTime}
                  defaultValue={DEFAULT_SYNTH_PARAMS.delayTime}
                  min={0.02}
                  max={1.2}
                  accent="blue"
                  size="sm"
                  formatValue={(v) => (delayBpmSync ? delaySyncDiv : `${Math.round(v * 1000)}ms`)}
                  onChange={(v) => {
                    if (delayBpmSync) setDelayBpmSync(false);
                    updateParam('delayTime', v);
                  }}
                  learnInfo={LEARN_TOOLTIPS.delayTime}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label="Feedback"
                  value={params.delayFeedback}
                  defaultValue={DEFAULT_SYNTH_PARAMS.delayFeedback}
                  min={0}
                  max={0.9}
                  accent="blue"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('delayFeedback', v)}
                  learnInfo={LEARN_TOOLTIPS.delayFeedback}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label="Tape Tone"
                  value={params.delayTone}
                  defaultValue={DEFAULT_SYNTH_PARAMS.delayTone}
                  min={400}
                  max={12000}
                  scale="log"
                  accent="blue"
                  size="sm"
                  formatValue={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}`)}
                  onChange={(v) => updateParam('delayTone', v)}
                  learnInfo={LEARN_TOOLTIPS.delayTone}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label="Delay Mix"
                  value={params.delayMix}
                  defaultValue={DEFAULT_SYNTH_PARAMS.delayMix}
                  min={0}
                  max={1}
                  accent="blue"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('delayMix', v)}
                  learnInfo={LEARN_TOOLTIPS.delayMix}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
              </div>

              <div className="grid grid-cols-2 gap-y-2 place-items-center pt-1.5 border-t border-white/8">
                <RotaryKnob
                  label={'Rev\nDecay'}
                  value={params.reverbDecay}
                  defaultValue={DEFAULT_SYNTH_PARAMS.reverbDecay}
                  min={0.1}
                  max={1.0}
                  accent="blue"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('reverbDecay', v)}
                  learnInfo={LEARN_TOOLTIPS.reverbDecay}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label={'Rev\nMix'}
                  value={params.reverbMix}
                  defaultValue={DEFAULT_SYNTH_PARAMS.reverbMix}
                  min={0}
                  max={1}
                  accent="blue"
                  size="sm"
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('reverbMix', v)}
                  learnInfo={LEARN_TOOLTIPS.reverbMix}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RotaryKnob
                  label={'Fuzz\nDrive'}
                  value={params.postDrive}
                  defaultValue={DEFAULT_SYNTH_PARAMS.postDrive}
                  min={0}
                  max={1}
                  accent="blue"
                  size="sm"
                  coloredCap
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                  onChange={(v) => updateParam('postDrive', v)}
                  learnInfo={LEARN_TOOLTIPS.postDrive}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                <RockerSwitch
                  label="Chorus"
                  offLabel="OFF"
                  onLabel="ON"
                  checked={params.chorusOn > 0.5}
                  accent="blue"
                  onChange={(v) => updateParam('chorusOn', v ? 1 : 0)}
                  learnInfo={LEARN_TOOLTIPS.chorusOn}
                  learnMode={learnMode}
                  onLearnHover={setLearnHover}
                />
                </div>
              </div>
            </ModuleRail>
          </div>

          {/* MODULAR EXPANSION RAIL: MASTER CLOCK & EDM DRUM MACHINE */}
          <DrumClockRail
            bpm={bpm}
            onBpmChange={setBpm}
            showSequencer={showSequencer}
            onToggleShowSequencer={() => setShowSequencer((s) => !s)}
            learnMode={learnMode}
            onLearnHover={setLearnHover}
          />

          {/* COLLAPSIBLE 16-STEP SEQUENCER RAIL */}
          {showSequencer && (
            <SequencerRail
              steps={seqSteps}
              currentStep={seqCurrentStep}
              isPlaying={seqIsPlaying}
              selectedStepIdx={selectedSeqStep}
              onSelectStep={setSelectedSeqStep}
              onChangeSteps={setSeqSteps}
              learnMode={learnMode}
              onLearnHover={setLearnHover}
            />
          )}

          {/* INTERACTIVE 2.5-OCTAVE KEYBOARD */}
          <div className="mt-2">
            <SynthKeyboard
              activeNotes={activeNotes}
              pitchBend={pitchBend}
              modWheel={modWheel}
              masterVol={params.masterVol}
              onPitchBendChange={setPitchBend}
              onModWheelChange={setModWheel}
              onMasterVolChange={(v) => updateParam('masterVol', v)}
              learnMode={learnMode}
              onLearnHover={setLearnHover}
            />
          </div>
        </main>

        {/* Right Walnut Wood Cheek */}
        <div className="hidden md:block w-5 lg:w-7 shrink-0 rounded-r-2xl walnut-cheek border-l border-black/80 border-b-[5px] border-b-[#1D1008]" />
          </div>
        </div>
      )}

      {/* Modals / Drawers */}
      <SubmitPatchModal
        isOpen={isSubmitOpen}
        onClose={() => setIsSubmitOpen(false)}
        currentParams={params}
        loadedBaselineParams={baselineParams}
        loadedPresetName={sourceCommunityPatch ? sourceCommunityPatch.name : currentPreset.name}
        parentPatch={sourceCommunityPatch}
        onSubmitted={(created) => {
          setCommunityPatches((prev) => [created, ...prev]);
          setSourceCommunityPatch({ id: created.id, name: created.name, author: created.author });
          setSynthSlots((prev) => ({
            ...prev,
            [activeSynthId]: {
              ...prev[activeSynthId],
              baseline: { ...params },
            },
          }));
          setIsCommunityOpen(true);
        }}
      />

      <SocialRecordModal
        isOpen={isRecordOpen}
        onClose={() => setIsRecordOpen(false)}
        s1PresetName={
          allPresets.find((p) => p.id === synthSlots[1].presetId)?.name || 'Synth 1'
        }
        s2PresetName={
          allPresets.find((p) => p.id === synthSlots[2].presetId)?.name || 'Synth 2'
        }
        bpm={bpm}
        activeNotes={activeNotes}
        activeParams={params}
        onCopyShareLink={handleCopyShareLink}
      />

      <CommunityDrawer
        isOpen={isCommunityOpen}
        onClose={() => {
          if (auditioningCommunityPatchId !== null) {
            audition.stop();
            setAuditioningCommunityPatchId(null);
            synthEngine.applyParams(params, true, activeSynthId);
          }
          setIsCommunityOpen(false);
        }}
        patches={communityPatches}
        auditioningPatchId={auditioningCommunityPatchId}
        onAuditionPatch={(patch) => void handleAuditionCommunityPatch(patch)}
        onVote={handleVotePatch}
        onLoadPatch={handleLoadCommunityPatch}
      />
    </div>
  );
}

export default App;
