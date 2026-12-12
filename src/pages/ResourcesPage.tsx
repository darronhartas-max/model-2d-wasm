import type React from 'react';
import { PRODUCER_RESOURCES, type SiteRoute } from '../data/siteProducts';
import { SiteFooter } from '../components/site/SiteChrome';

interface ResourcesPageProps {
  onNavigate: (route: SiteRoute) => void;
}

export const ResourcesPage: React.FC<ResourcesPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen w-full text-[#EDE6D8] flex flex-col">
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 pb-16 space-y-12">
        {/* Header */}
        <section className="rounded-xl border border-[#3E4552] bg-[linear-gradient(180deg,#252A33_0%,#1A1E24_100%)] p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#13161B] border border-[#E09F3E]/40 text-[11px] font-mono uppercase tracking-[0.18em] text-[#E09F3E]">
              SynthDepot // Producer Resources
            </span>
            <button
              type="button"
              onClick={() => onNavigate('model-2d')}
              className="px-3.5 py-1.5 rounded bg-[#D95338] hover:bg-[#E56247] text-xs font-mono font-bold text-[#14171D] transition-colors cursor-pointer"
            >
              Open MODEL 2D WASM
            </button>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F5EFE6] mb-3">
            Guides, Patch Links &amp; Open-Source Studio Tools
          </h1>
          <p className="text-sm sm:text-base text-[#A8B0BD] max-w-3xl leading-relaxed">
            Everything you need to get started with browser-native synthesis on SynthDepot.com - curated by{' '}
            <strong className="text-[#EDE6D8]">Darron H Lee</strong>. Future preset packs, WebMIDI utilities, and new
            web instruments will be added here as the catalog grows.
          </p>
        </section>

        {/* Resource Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PRODUCER_RESOURCES.map((res) => (
            <div
              key={res.title}
              className="rounded-xl border border-[#353B46] bg-[#191D24]/95 p-6 flex flex-col justify-between"
              style={{ borderLeftWidth: '4px', borderLeftColor: res.accent }}
            >
              <div>
                <div
                  className="text-[11px] font-mono uppercase tracking-[0.18em] mb-2"
                  style={{ color: res.accent }}
                >
                  {res.category}
                </div>
                <h2 className="text-xl font-semibold text-[#F5EFE6] mb-2">{res.title}</h2>
                <p className="text-sm text-[#A8B0BD] leading-relaxed mb-5">{res.description}</p>
              </div>

              <div>
                {res.route ? (
                  <button
                    type="button"
                    onClick={() => onNavigate(res.route!)}
                    className="px-4 py-2 rounded bg-[#252B34] hover:bg-[#313844] border border-[#454D5C] text-xs font-mono font-semibold text-[#F5EFE6] transition-colors cursor-pointer"
                  >
                    {res.actionLabel} →
                  </button>
                ) : res.externalUrl ? (
                  <a
                    href={res.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block px-4 py-2 rounded bg-[#252B34] hover:bg-[#313844] border border-[#454D5C] text-xs font-mono font-semibold text-[#F5EFE6] transition-colors"
                  >
                    {res.actionLabel} ↗
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </section>

        {/* Expandable Roadmap / Future Apps Notice */}
        <section className="rounded-xl border border-dashed border-[#3E4552] bg-[#161A20]/80 p-6 sm:p-8 text-center">
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8E96A4] mb-2">
            Expanding Catalog
          </div>
          <h2 className="text-lg font-semibold text-[#F5EFE6] mb-2">
            More SynthDepot Apps &amp; Patch Packs Coming Soon
          </h2>
          <p className="text-sm text-[#9AA3B2] max-w-xl mx-auto leading-relaxed">
            SynthDepot.com is designed as an open hub for browser-native audio instruments, drum machines, and producer
            utilities. Check back for upcoming releases or follow progress on GitHub.
          </p>
        </section>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
};
