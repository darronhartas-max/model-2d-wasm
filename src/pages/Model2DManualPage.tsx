import type React from 'react';
import type { SiteRoute } from '../data/siteProducts';
import { SiteFooter } from '../components/site/SiteChrome';

interface Model2DManualPageProps {
  onNavigate: (route: SiteRoute) => void;
}

const SIGNAL_RAILS = [
  {
    name: '01 // Oscillators & Hard Sync',
    accent: '#D95338',
    summary:
      'Dual anti-aliased PolyBLEP oscillators (Saw, Pulse/PWM, Triangle, Sub-Octave) plus Oscillator Hard Sync where Osc 1 resets Osc 2 phase at audio rate for searing harmonic sweeps.',
    tips: [
      'Use Fine Tune & Detune on Osc 2 for wide analog thickness without muddying the fundamental.',
      'Enable Hard Sync and sweep Osc 2 pitch or envelope depth for classic aggressive EDM/electro leads.',
    ],
  },
  {
    name: '02 // Ladder & Diode Filters',
    accent: '#4F9EE8',
    summary:
      'Switchable 24dB/oct Moog-style ladder filter and 18dB/oct 303-style diode ladder filter with self-oscillating resonance, key tracking, and dedicated ADSR envelope.',
    tips: [
      'Choose the Diode 18dB mode for squelchy acid lines and vocal-like midrange resonance.',
      'High MIDI velocity (100+) triggers 303 Accent: boosting filter envelope depth and shortening decay.',
    ],
  },
  {
    name: '03 // Envelopes & Modulation',
    accent: '#E09F3E',
    summary:
      'Snappy exponential Filter and Amp ADSR envelopes alongside a multi-shape LFO (Sine, Triangle, Square, Sample & Hold) routable to pitch, filter cutoff, and pulse width.',
    tips: [
      'Keep Amp Attack near 0ms and Filter Decay tight for punchy funk and house basslines.',
      'Route Mod Wheel (CC1) or LFO Depth to Cutoff for expressive live phrasing.',
    ],
  },
  {
    name: '04 // Drive & Analog FX',
    accent: '#B565D9',
    summary:
      'Pre-HPF Big Muff / DS-1 style hard-clipping fuzz, stereo analog BBD chorus, tempo-synced ping-pong delay, algorithmic hall reverb, and a mastering 1176-style FET limiter.',
    tips: [
      'Keep Delay dry on Synth 1 (Sequencer Bass) so low-end grooves stay tight, and add stereo delay/chorus on Synth 2 (Lead).',
      'Engage Drive after the 18dB Diode filter to get the classic screaming rave acid bite.',
    ],
  },
  {
    name: '05 // 16-Step Sequencer & Drums',
    accent: '#38B2AC',
    summary:
      'Sample-accurate 16-step sequencer with Tie/Hold, Glide, Accent, 10 curated house/disco/EDM patterns with root keys, and a synced 10-pattern punchy drum machine.',
    tips: [
      'Use the live key-shift buttons (I / IV / V / VI) next to the octave controls to transpose progressions on the fly.',
      'Save your own custom 16-step patterns locally or share the entire patch via URL.',
    ],
  },
  {
    name: '06 // Social Video Recorder',
    accent: '#E5486D',
    summary:
      'Built-in 9:16 Vertical Shorts (TikTok / YouTube Shorts) and 16:9 Landscape recorder capturing live audio + automated camera pans, zooms, and safe-zone overlays.',
    tips: [
      'Tweak filter cutoff and resonance live while recording—all dial movements are captured in sync.',
      'Export directly as a ready-to-post video file with zero external screen-recording software.',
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
            MODEL 2D WASM pairs two independent synthesizer channels—<strong>Synth 1 (Seq)</strong> for locked
            basslines and arps, and <strong>Synth 2 (Lead)</strong> for live expressive solos—inside a single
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
              Instant Patch Sharing
            </div>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-2">
              Zero-Account URL Presets
            </h2>
            <p className="text-sm text-[#A8B0BD] leading-relaxed mb-4">
              Every dial position on MODEL 2D WASM serializes directly into the browser URL via{' '}
              <code className="text-[#EDE6D8] bg-[#12151A] px-1.5 py-0.5 rounded">?patch=...</code>. Copy the address
              bar at any time to bookmark a sound or send it to another producer—opening the link boots straight into
              the synth with your exact patch loaded.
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
