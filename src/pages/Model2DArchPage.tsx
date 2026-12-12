import type React from 'react';
import type { SiteRoute } from '../data/siteProducts';
import { SiteFooter } from '../components/site/SiteChrome';

interface Model2DArchPageProps {
  onNavigate: (route: SiteRoute) => void;
}

const DSP_STAGES = [
  {
    stage: '01',
    title: 'PolyBLEP Anti-Aliased Oscillators & Hard Sync',
    badge: 'Oscillators',
    color: '#D95338',
    detail:
      'Oscillators 1 and 2 run polynomial band-limited step (PolyBLEP) correction at native AudioWorklet sample rate, suppressing foldover aliasing on high-octave saw and square leads. Hard Sync resets Osc 2 phase directly from Osc 1 zero-crossings for zero-latency analog sync sweeps.',
  },
  {
    stage: '02',
    title: 'Dual Filter Topology: 24dB 4-Pole Ladder vs 18dB 3-Pole Diode Ladder',
    badge: 'Faust DSP',
    color: '#4F9EE8',
    detail:
      'Compiled from Faust DSP into WebAssembly (WASM): choose between a classic 4-pole 24dB/oct ladder filter for warm, rounded subtractive bass and a 3-pole 18dB/oct diode ladder filter for hollow, screaming acid-style resonance with fixed-time slide and accent coupling.',
  },
  {
    stage: '03',
    title: '110 Hz Clean-Sub Crossover Fuzz & 3-Band OTT Multiband',
    badge: 'Saturation & OTT',
    color: '#B565D9',
    detail:
      'A 4th-order Linkwitz-Riley crossover at 110 Hz keeps sub-bass clean and solid while driving warm tanh and DS-1 diode grit on the mids and highs. Post-chorus, a 3-band Linkwitz-Riley OTT compressor (160 Hz / 2500 Hz) applies stereo-linked upward and downward compression with a -65 dB silence gate.',
  },
  {
    stage: '04',
    title: 'Stereo BBD Chorus, Synced Delay, Modulated FDN Reverb & Safety Limiter',
    badge: 'Master Bus',
    color: '#38B2AC',
    detail:
      'Dual-channel outputs sum into an analog-voiced BBD chorus, tempo-locked ping-pong delay, and a modulated Valhalla-style FDN reverb tail (45 ms pre-delay, 140 Hz wet HPF, quadrature tail modulation). Both synths and drums then sum through a -1.0 dBFS Master Safety Limiter before live output and .WAV capture.',
  },
  {
    stage: '05',
    title: 'Swung Groove Clock, Sidechain Pump, .WAV Export & Cloud Patch API',
    badge: 'Timing & I/O',
    color: '#E09F3E',
    detail:
      'Lookahead Web Audio scheduling aligns 16-step Synth 1 patterns, synthesized drum hits, BPM-synced LFO/delay, 50%–72% UKG swing, and beat/kick-synced Synth Sidechain Pump to the hardware audio clock - while supporting bar-accurate 16-bit stereo .WAV loop export, 9:16/16:9 video capture, and a rate-limited Node.js Cloud Patch API with /p/<id> remix trees.',
  },
];

export const Model2DArchPage: React.FC<Model2DArchPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen w-full text-[#EDE6D8] flex flex-col">
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 pb-16 space-y-12">
        {/* Hero */}
        <section className="rounded-xl border border-[#3E4552] bg-[linear-gradient(180deg,#252A33_0%,#1A1E24_100%)] p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#13161B] border border-[#4F9EE8]/40 text-[11px] font-mono uppercase tracking-[0.18em] text-[#4F9EE8]">
              MODEL 2D WASM // DSP &amp; WebAssembly (WASM) Architecture
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('model-2d-manual')}
                className="px-3 py-1.5 rounded border border-[#3E4552] bg-[#14171D] text-xs font-mono text-[#B0B7C3] hover:text-[#F5EFE6] hover:border-[#6B7485] transition-colors cursor-pointer"
              >
                ← User Manual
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
            Faust DSP Compiled to WebAssembly (WASM) AudioWorklet
          </h1>
          <p className="text-sm sm:text-base text-[#A8B0BD] max-w-3xl leading-relaxed">
            Built for zero-compromise browser synthesis, MODEL 2D WASM runs its entire dual-voice signal graph inside a
            dedicated real-time audio thread - eliminating main-thread UI jitter and plugin installation overhead.
          </p>
        </section>

        {/* Architecture Pipeline */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-[#F5EFE6]">Signal Processing Pipeline</h2>
          <div className="space-y-4">
            {DSP_STAGES.map((item) => (
              <div
                key={item.stage}
                className="rounded-xl border border-[#353B46] bg-[#191D24]/95 p-5 sm:p-6 flex flex-col sm:flex-row gap-4 sm:items-start"
              >
                <div
                  className="shrink-0 w-12 h-12 rounded-lg bg-[#12151A] border border-[#303642] flex items-center justify-center font-mono text-sm font-bold"
                  style={{ color: item.color }}
                >
                  {item.stage}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <h3 className="text-base sm:text-lg font-semibold text-[#F5EFE6]">{item.title}</h3>
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-[#12151A] border border-[#2F3540]"
                      style={{ color: item.color }}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#A8B0BD] leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Open Source Callout */}
        <section className="rounded-xl border border-[#383F4B] bg-[#171B22] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#38B2AC] mb-1.5">
              Open Source // Public Repository
            </div>
            <h2 className="text-xl font-bold text-[#F5EFE6] mb-2">
              Inspect the Faust DSP &amp; React AudioWorklet Source
            </h2>
            <p className="text-sm text-[#A8B0BD] max-w-2xl leading-relaxed">
              MODEL 2D WASM is open source by Darron H Lee. Fork the repo, study the WebAssembly (WASM) AudioWorklet bridge,
              or contribute new factory presets and sequencer patterns.
            </p>
          </div>
          <a
            href="https://github.com/darronhartas-max/model-2d-wasm"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 px-5 py-2.5 rounded-lg bg-[#252B34] hover:bg-[#313844] border border-[#495264] text-xs font-mono font-semibold text-[#F5EFE6] transition-colors"
          >
            View on GitHub ↗
          </a>
        </section>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
};
