import type React from 'react';
import type { SiteRoute } from '../data/siteProducts';
import { SiteFooter } from '../components/site/SiteChrome';

interface Model2DManualPageProps {
  onNavigate: (route: SiteRoute) => void;
}

const SIGNAL_RAILS = [
  {
    name: '01 // Oscillators, Hard Sync & Mixer',
    accent: '#2889A8',
    summary:
      'Dual anti-aliased PolyBLEP oscillators (Saw, Pulse/PWM, Triangle, Sine, and Dirt), 32′–2′ octave ranges, Oscillator Hard Sync (Osc 1 resets Osc 2 phase at audio rate), plus the 4-channel Mixer with Sub (-1 Oct) and White/Pink Noise.',
    tips: [
      'Use Fine Tune & Pulse Width on Osc 2 for wide analog thickness without muddying the fundamental.',
      'Enable Hard Sync and sweep Osc 2 pitch or envelope depth for classic aggressive EDM/electro leads.',
    ],
  },
  {
    name: '02 // Ladder & Diode Filters',
    accent: '#D84B78',
    summary:
      'Switchable 24dB/oct 4-pole ladder filter and 18dB/oct 3-pole acid-style diode ladder filter with self-oscillating resonance, key tracking (OFF/50%/100%), Vel→Filt dynamics, and dedicated Filter Contour.',
    tips: [
      'Choose the 24dB 303 Diode mode for squelchy acid lines and vocal-like midrange resonance.',
      'Use Vel→Filt to scale filter envelope opening continuously from MIDI velocity, while velocity 100+ triggers Accent.',
    ],
  },
  {
    name: '03 // Envelopes & Modulation',
    accent: '#E09F3E',
    summary:
      'Snappy Filter and Amp ADSR envelopes with Vel→Amp dynamics, alongside a phase-resettable LFO (Tri, Square, S&H) with FREE/SYNC Key-Reset and BPM-synced rates (1/1 to 1/16).',
    tips: [
      'Enable LFO Key-Reset (SYNC) to lock LFO sweeps and S&H steps to every new note-on.',
      'Use LFO Sync to lock vibrato or filter wobble to musical divisions of the Master BPM.',
    ],
  },
  {
    name: '04 // Drive, OTT, FX & Presets',
    accent: '#4F9EE8',
    summary:
      '110 Hz clean-sub Fuzz Drive crossover, 3-band Linkwitz-Riley OTT multiband compressor, stereo analog-style BBD chorus, BPM-synced tape delay (DLY Sync), modulated Valhalla-style FDN reverb, FET + Master Safety Limiter, plus the mustard Presets & Riff audition panel.',
    tips: [
      'Dial in OTT (0%–100%) in FX & MASTER for hyper-present, glued leads and acid lines - sub-bass below 110 Hz stays clean even at full Fuzz Drive.',
      'Keep Delay dry on Synth 1 (Sequencer Bass) so low-end grooves stay tight, and add stereo delay/chorus on Synth 2 (Lead).',
      'Save custom patches locally (with 1-click delete) or preview them instantly using the Play Riff & Loop controls.',
    ],
  },
  {
    name: '05 // 16-Step Sequencer & Groove Clock',
    accent: '#9F5FD6',
    summary:
      'Sample-accurate 16-step sequencer with Tie/Hold, Glide, Accent, 10 curated house/disco/EDM patterns, 10 synced drum grooves, toggleable SWG Shuffle/Swing (50% straight to 72% UKG), and Beat-Synced Sidechain PUMP.',
    tips: [
      'Toggle PUMP ON/OFF in the Groove Clock rail to duck Synth 1 & Synth 2 around the drum kick (or quarter-note beat) for instant club bounce.',
      'Toggle SWG ON/OFF in the Groove Clock rail to A/B straight 16ths against triplet shuffle or heavy UKG swing.',
      'Use the live key-shift buttons (I / IV / V / VI) next to the octave controls to transpose progressions on the fly.',
    ],
  },
  {
    name: '06 // .WAV Loop & Social Video Export',
    accent: '#E5486D',
    summary:
      'Inside the Rec modal, export uncompressed 2-bar or 4-bar 16-bit stereo .WAV loops synced to Master BPM for your DAW, or record 9:16 Vertical Shorts and 16:9 Landscape videos.',
    tips: [
      'Use DAW .WAV Loop Export to bounce clean 2-bar or 4-bar stems ready to drop into Ableton, Logic, or FL Studio.',
      'For social clips, tweak filter cutoff and resonance live while recording - all dial movements are captured in sync.',
    ],
  },
];

const SHORTCUTS = [
  { key: 'A – P', action: 'Play chromatic notes across the active keyboard octave' },
  { key: 'Z / X', action: 'Shift keyboard octave down / up' },
  { key: 'C / V', action: 'Decrease / increase glide or performance control' },
  { key: 'MIDI CC 1', action: 'Modulation Wheel → LFO / Vibrato depth' },
  { key: 'MIDI CC 74', action: 'Filter Cutoff sweep in real time' },
  { key: 'Vel ≥ 100', action: 'Triggers 303-style Accent (filter boost + snappy decay)' },
];

export const Model2DManualPage: React.FC<Model2DManualPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen w-full text-[#EDE6D8] flex flex-col">
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 pb-16 space-y-12">
        {/* Header */}
        <section className="rounded-xl border border-[#3E4552] bg-[linear-gradient(180deg,#252A33_0%,#1A1E24_100%)] p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#13161B] border border-[#D95338]/40 text-[11px] font-mono uppercase tracking-[0.18em] text-[#D95338]">
              MODEL 2D WASM // User Manual
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('model-2d-architecture')}
                className="px-3 py-1.5 rounded border border-[#3E4552] bg-[#14171D] text-xs font-mono text-[#B0B7C3] hover:text-[#F5EFE6] hover:border-[#6B7485] transition-colors cursor-pointer"
              >
                DSP Architecture →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('model-2d')}
                className="px-3.5 py-1.5 rounded bg-[#D95338] hover:bg-[#E56247] text-xs font-mono font-bold text-[#14171D] transition-colors cursor-pointer"
              >
                Launch Synth
              </button>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F5EFE6] mb-3">
            Dual-Channel Analog &amp; Acid Performance Guide
          </h1>
          <p className="text-sm sm:text-base text-[#A8B0BD] max-w-3xl leading-relaxed">
            MODEL 2D WASM pairs two independent synthesizer channels - <strong>Synth 1 (Seq)</strong> for locked
            basslines and arps, and <strong>Synth 2 (Lead)</strong> for live expressive solos - inside a single
            colour-coded signal-flow console.
          </p>
        </section>

        {/* Dual-Channel Workflow */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#383F4B] bg-[#191D24]/90 p-6">
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#4F9EE8] mb-2">
              Dual-Engine Architecture
            </div>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-2">
              Synth 1 (Seq) + Synth 2 (Lead)
            </h2>
            <p className="text-sm text-[#A8B0BD] leading-relaxed mb-4">
              Use the channel toggle in the FX / Master section to switch the front panel between Synth 1 and Synth 2.
              Synth 1 drives the 16-step sequencer (defaulting to a tight, delay-free funk bass), while Synth 2 stays
              ready on your MIDI keyboard or QWERTY keys with its own independent patch, filter, and stereo FX.
            </p>
            <div className="text-xs font-mono text-[#8E96A4] border-t border-[#2B313B] pt-3">
              Tip: Both engines share the master clock so drums, basslines, and delay tails stay locked.
            </div>
          </div>

          <div className="rounded-xl border border-[#383F4B] bg-[#191D24]/90 p-6">
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#E09F3E] mb-2">
              Cloud Patch Vault &amp; Remix Trees
            </div>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-2">
              Short /p/&lt;id&gt; Links &amp; Live Audition
            </h2>
            <p className="text-sm text-[#A8B0BD] leading-relaxed mb-4">
              Publish tweaked patches to <strong>Community Patches</strong> to get a short{' '}
              <code className="text-[#EDE6D8] bg-[#12151A] px-1.5 py-0.5 rounded">/p/&lt;id&gt;</code> share link and
              join the public <strong>Remix Trees</strong>. Preview any community sound directly in the drawer before
              loading it, or use <code className="text-[#EDE6D8] bg-[#12151A] px-1.5 py-0.5 rounded">?patch=...</code>{' '}
              URLs for private sharing.
            </p>
            <div className="text-xs font-mono text-[#8E96A4] border-t border-[#2B313B] pt-3">
              Local user presets and custom 16-step sequences are also persisted automatically in browser storage.
            </div>
          </div>
        </section>

        {/* 6 Colour-Coded Rails */}
        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-[#F5EFE6]">The 6 Colour-Coded Signal Rails</h2>
            <p className="text-sm text-[#9AA3B2] mt-1">
              Every module is colour-coded left-to-right and top-to-bottom to match its stage in the audio path.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SIGNAL_RAILS.map((rail) => (
              <div
                key={rail.name}
                className="rounded-xl border border-[#353B46] bg-[#1A1E25]/95 p-5 flex flex-col justify-between"
                style={{ borderTopWidth: '3px', borderTopColor: rail.accent }}
              >
                <div>
                  <h3 className="text-sm font-mono font-bold uppercase tracking-wider mb-2" style={{ color: rail.accent }}>
                    {rail.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#B7BECA] leading-relaxed mb-4">{rail.summary}</p>
                </div>
                <ul className="space-y-2 border-t border-[#2A303A] pt-3">
                  {rail.tips.map((tip) => (
                    <li key={tip} className="text-xs text-[#8E97A6] leading-relaxed flex gap-2">
                      <span style={{ color: rail.accent }}>▸</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* QWERTY & WebMIDI Reference */}
        <section className="rounded-xl border border-[#353B46] bg-[#191D24]/95 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold text-[#F5EFE6]">QWERTY &amp; WebMIDI Control Map</h2>
              <p className="text-xs sm:text-sm text-[#9AA3B2] mt-1">
                Plug in any class-compliant USB MIDI controller (Chrome / Edge) or play immediately from your laptop
                keyboard.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('model-2d')}
              className="px-4 py-2 rounded bg-[#252B34] hover:bg-[#313844] border border-[#454D5C] text-xs font-mono text-[#F5EFE6] transition-colors cursor-pointer"
            >
              Try in Synth Studio →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SHORTCUTS.map((item) => (
              <div
                key={item.key}
                className="rounded-lg border border-[#2D333E] bg-[#13161B] px-4 py-3 flex items-start gap-3"
              >
                <span className="shrink-0 px-2 py-0.5 rounded bg-[#232831] border border-[#3C4452] font-mono text-[11px] font-bold text-[#E09F3E]">
                  {item.key}
                </span>
                <span className="text-xs text-[#B7BECA] leading-relaxed">{item.action}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
};
