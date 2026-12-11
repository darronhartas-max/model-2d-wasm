import React from 'react';
import { BookOpen, Cpu, ExternalLink, Home, Layers, Play, Waves } from 'lucide-react';
import { SiteRoute } from '../../data/siteProducts';

interface SiteNavBarProps {
  route: SiteRoute;
  onNavigate: (route: SiteRoute) => void;
}

export const SiteNavBar: React.FC<SiteNavBarProps> = ({ route, onNavigate }) => {
  const isModel2DSection =
    route === 'model-2d' || route === 'model-2d-manual' || route === 'model-2d-architecture';

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#14171C]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6">
        {/* SynthDepot Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1976D2]/20 ring-1 ring-[#1976D2]/60 group-hover:bg-[#1976D2]/30 transition-colors">
            <Waves className="h-4 w-4 text-[#64B5F6]" />
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white">
              SYNTH<span className="text-[#CF8A1E]">DEPOT</span>
            </div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-[#7E8794]">
              Web Instruments by Darron H Lee
            </div>
          </div>
        </button>

        {/* Primary Site Links */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              route === 'home'
                ? 'bg-[#282D35] text-white ring-1 ring-white/20'
                : 'text-[#9AA2AE] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('model-2d')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              route === 'model-2d'
                ? 'bg-[#1976D2] text-white shadow-[0_0_12px_rgba(25,118,210,0.45)]'
                : isModel2DSection
                ? 'bg-[#1976D2]/25 text-[#93C5FD] ring-1 ring-[#1976D2]/50'
                : 'bg-[#1976D2]/15 text-[#93C5FD] ring-1 ring-[#1976D2]/40 hover:bg-[#1976D2] hover:text-white'
            }`}
          >
            <Play className="h-3 w-3 fill-current" />
            <span>MODEL 2D WASM</span>
          </button>

          {/* MODEL 2D Sub-pages */}
          <button
            type="button"
            onClick={() => onNavigate('model-2d-manual')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              route === 'model-2d-manual'
                ? 'bg-[#1B6B85] text-white'
                : 'text-[#9AA2AE] hover:bg-white/5 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Manual</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('model-2d-architecture')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              route === 'model-2d-architecture'
                ? 'bg-[#A82E5B] text-white'
                : 'text-[#9AA2AE] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">DSP &amp; Tech</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('resources')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              route === 'resources'
                ? 'bg-[#5D872C] text-white'
                : 'text-[#9AA2AE] hover:bg-white/5 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Resources</span>
          </button>

          <a
            href="https://github.com/darronhartas-max/model-2d-wasm"
            target="_blank"
            rel="noreferrer"
            className="hidden md:flex items-center gap-1 rounded-lg bg-[#1F2328] px-2.5 py-1.5 text-xs font-semibold text-[#C5CCD6] ring-1 ring-white/10 hover:bg-white/10 hover:text-white"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </nav>
  );
};

export const SiteFooter: React.FC<{ onNavigate: (route: SiteRoute) => void }> = ({
  onNavigate,
}) => (
  <footer className="mt-10 border-t border-white/10 bg-[#111317] px-4 py-6 text-xs text-[#7E8794]">
    <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4">
      <div>
        <span className="font-bold uppercase tracking-wider text-white">SYNTHDEPOT.COM</span>{' '}
        — Free Open-Source Web Instruments &amp; Producer Tools by{' '}
        <span className="text-[#F3E9D2]">Darron H Lee</span>.
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => onNavigate('model-2d')}
          className="hover:text-white cursor-pointer"
        >
          MODEL 2D WASM
        </button>
        <button
          type="button"
          onClick={() => onNavigate('model-2d-manual')}
          className="hover:text-white cursor-pointer"
        >
          Manual
        </button>
        <button
          type="button"
          onClick={() => onNavigate('model-2d-architecture')}
          className="hover:text-white cursor-pointer"
        >
          DSP Architecture
        </button>
        <button
          type="button"
          onClick={() => onNavigate('resources')}
          className="hover:text-white cursor-pointer"
        >
          Resources
        </button>
        <button
          type="button"
          onClick={() => onNavigate('legal')}
          className="hover:text-white cursor-pointer"
        >
          Privacy &amp; Terms
        </button>
        <a
          href="https://github.com/darronhartas-max/model-2d-wasm"
          target="_blank"
          rel="noreferrer"
          className="hover:text-white"
        >
          GitHub
        </a>
      </div>
    </div>
  </footer>
);
