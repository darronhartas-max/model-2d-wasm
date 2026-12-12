import React from 'react';
import {
  ArrowRight,
  Cpu,
  Globe,
  Play,
  Radio,
  Sparkles,
  Video,
  Waves,
} from 'lucide-react';
import { SYNTHDEPOT_PRODUCTS, SiteRoute } from '../data/siteProducts';
import { SiteFooter } from '../components/site/SiteChrome';
import model2dHeroImg from '../assets/model2d-hero.jpg';

interface HomePageProps {
  onNavigate: (route: SiteRoute) => void;
}

const ADVANTAGES = [
  {
    title: 'Zero-Compromise WebAssembly (WASM) DSP',
    description:
      'WASM lets studio-grade audio code run at near-native C++ speed right inside your browser tab - anti-aliased PolyBLEP oscillators, tanh saturation, 24dB ladder & 18dB diode filters, 3-band OTT, and Master Safety Limiting.',
    accent: '#1B6B85',
    icon: <Cpu className="h-4 w-4 text-white" />,
  },
  {
    title: 'Zero Install. Zero Sign-Up.',
    description:
      'Launches instantly in Chrome, Edge, Brave, Opera, and mobile browsers on Mac, Windows, Linux, and iPad. No plugins, no dongles, no downloads.',
    accent: '#5D872C',
    icon: <Globe className="h-4 w-4 text-white" />,
  },
  {
    title: 'Hardware WebMIDI & Playability',
    description:
      'Plug in any USB MIDI controller (Pitch Bend, Mod Wheel CC1, Cutoff CC74, continuous Velocity → Filter/Amp, velocity 100+ Accent), or play across the 3.5-octave keybed with QWERTY and touch glissando.',
    accent: '#A82E5B',
    icon: <Radio className="h-4 w-4 text-white" />,
  },
  {
    title: 'Groove Clock, Swing, .WAV & Video',
    description:
      'Layer Synth 2 over Synth 1\'s 16-step sequencer and drums with 50%–72% UKG Swing, Beat-Synced Sidechain Pump, 3-band OTT, and Master Safety Limiter, then export 2/4-bar 16-bit .WAV loops for your DAW or 9:16 / 16:9 social videos.',
    accent: '#CF8A1E',
    icon: <Video className="h-4 w-4 text-white" />,
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_38%_20%,#2C323D_0%,#16191F_55%,#0C0E12_100%)] text-[#E6E8EB]">
      <div className="mx-auto max-w-[1200px] px-4 pt-8 pb-6 sm:px-6">
        {/* HERO HARDWARE CHASSIS */}
        <section className="relative flex items-stretch rounded-2xl shadow-[0_32px_70px_-10px_rgba(0,0,0,0.95),0_2px_0_rgba(255,255,255,0.08)]">
          <div className="hidden md:block w-5 shrink-0 rounded-l-2xl walnut-cheek border-r border-black/80" />
          <div className="chassis-grain flex-1 rounded-2xl md:rounded-none p-6 sm:p-8 lg:p-10 ring-1 ring-white/12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#1976D2]/20 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-[#93C5FD] ring-1 ring-[#1976D2]/50">
                  <Sparkles className="h-3.5 w-3.5" />
                  SynthDepot.com // Open-Source Web Audio Lab
                </div>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl xl:text-5xl">
                  Studio-Grade Analog Synths,{' '}
                  <span className="text-[#64B5F6]">Straight in Your Browser.</span>
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#B5BDC8] sm:text-base">
                  Built by music producer &amp; developer <strong className="text-white">Darron H Lee</strong>.
                  Play our flagship <strong className="text-white">MODEL 2D WASM</strong> dual-synth - a
                  classic analog-style &amp; acid-style hybrid powered by Faust WebAssembly (WASM - near-native
                  C++ audio speed running directly inside your browser) - with zero installation,
                  plug-and-play WebMIDI, and instant social video export.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('model-2d')}
                    className="flex items-center gap-2 rounded-xl bg-[#1976D2] px-6 py-3 text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_8px_24px_rgba(25,118,210,0.45)] hover:bg-[#1E88E5] transition-all cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Launch MODEL 2D WASM
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('model-2d-manual')}
                    className="flex items-center gap-2 rounded-xl bg-[#252A30] px-5 py-3 text-sm font-bold text-[#E6E8EB] ring-1 ring-white/15 hover:bg-white/10 transition-all cursor-pointer"
                  >
                    Read Manual &amp; MIDI Guide
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <button
                  type="button"
                  onClick={() => onNavigate('model-2d')}
                  title="Click to launch MODEL 2D WASM"
                  className="group relative block w-full overflow-hidden rounded-xl border border-white/15 bg-[#0D1014] shadow-[0_22px_50px_-10px_rgba(0,0,0,0.9)] ring-1 ring-black/60 hover:border-[#64B5F6]/50 transition-all cursor-pointer"
                >
                  <img
                    src={model2dHeroImg}
                    alt="MODEL 2D WASM Synthesizer Interface"
                    className="block w-full h-auto object-cover group-hover:scale-[1.015] transition-transform duration-300"
                  />
                </button>
              </div>
            </div>
          </div>
          <div className="hidden md:block w-5 shrink-0 rounded-r-2xl walnut-cheek border-l border-black/80" />
        </section>

        {/* ADAPTABLE APPS & PRODUCTS GRID */}
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#9AA2AE]">
              Instruments &amp; Ecosystem
            </h2>
            <span className="font-mono text-[11px] text-[#6E7785]">
              100% Browser-Native • No Sign-Up
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {SYNTHDEPOT_PRODUCTS.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl bg-[#1E2228] p-5 shadow-lg ring-1 ring-white/10 hover:ring-white/25 transition-all"
              >
                <div>
                  <div
                    style={{ backgroundColor: item.accent }}
                    className="mb-3 flex items-center justify-between rounded-lg px-3 py-1.5 shadow"
                  >
                    <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                      <Waves className="h-3.5 w-3.5" />
                      {item.name}
                    </span>
                    <span className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                      {item.status === 'live' ? 'LIVE' : 'ROADMAP'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white">{item.tagline}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#9AA2AE]">
                    {item.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.badges.map((b) => (
                      <span
                        key={b}
                        className="rounded-md bg-[#14171A] px-2 py-0.5 font-mono text-[10px] text-[#C5CCD6] ring-1 ring-white/8"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                {item.route && (
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route!)}
                    className="mt-5 flex items-center justify-center gap-1.5 rounded-xl bg-[#14171A] px-4 py-2 text-xs font-bold text-white ring-1 ring-white/15 hover:bg-white/10 cursor-pointer"
                  >
                    {item.status === 'live' ? 'Open Instrument' : 'Explore Resources'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* CORE ADVANTAGES (REPURPOSED FROM SYNTHDEPOT) */}
        <section className="mt-10">
          <h2 className="mb-4 text-xs font-extrabold uppercase tracking-[0.16em] text-[#9AA2AE]">
            Engineered for Musicians &amp; Sound Designers
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {ADVANTAGES.map((adv) => (
              <div
                key={adv.title}
                className="rounded-2xl bg-[#1B1F24] p-5 ring-1 ring-white/10"
              >
                <div className="mb-2.5 flex items-center gap-2.5">
                  <span
                    style={{ backgroundColor: adv.accent }}
                    className="flex h-7 w-7 items-center justify-center rounded-lg shadow"
                  >
                    {adv.icon}
                  </span>
                  <h3 className="text-sm font-bold text-white">{adv.title}</h3>
                </div>
                <p className="text-xs leading-relaxed text-[#9AA2AE]">{adv.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
};
