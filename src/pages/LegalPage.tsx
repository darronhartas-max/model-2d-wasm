import type React from 'react';
import type { SiteRoute } from '../data/siteProducts';
import { SiteFooter } from '../components/site/SiteChrome';

interface LegalPageProps {
  onNavigate: (route: SiteRoute) => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen w-full text-[#EDE6D8] flex flex-col">
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-10 pb-16 space-y-8">
        {/* Header */}
        <section className="rounded-xl border border-[#3E4552] bg-[linear-gradient(180deg,#252A33_0%,#1A1E24_100%)] p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#13161B] border border-[#4F9EE8]/40 text-[11px] font-mono uppercase tracking-[0.18em] text-[#4F9EE8]">
              SynthDepot.com // Legal &amp; Privacy
            </span>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-3 py-1.5 rounded border border-[#3E4552] bg-[#14171D] text-xs font-mono text-[#B0B7C3] hover:text-[#F5EFE6] hover:border-[#6B7485] transition-colors cursor-pointer"
            >
              ← Back to Home
            </button>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F5EFE6] mb-2">
            Privacy Policy &amp; Terms of Use
          </h1>
          <p className="text-xs font-mono text-[#8E96A4]">
            Last Updated: December 2026 // Operator: Darron H Lee (SynthDepot.com)
          </p>
        </section>

        {/* Privacy Policy */}
        <section className="rounded-xl border border-[#353B46] bg-[#191D24]/95 p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#F5EFE6]">1. Privacy Policy</h2>
          <p className="text-sm text-[#B7BECA] leading-relaxed">
            SynthDepot.com and <strong>MODEL 2D WASM</strong> are designed to run entirely inside your web browser
            without user accounts, login walls, or third-party advertising trackers.
          </p>
          <ul className="space-y-2.5 text-sm text-[#A8B0BD] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#EDE6D8]">No Tracking Cookies or Accounts:</strong> We do not require registration
              or store advertising/analytics tracking cookies.
            </li>
            <li>
              <strong className="text-[#EDE6D8]">Browser Storage Only:</strong> When you save a user preset or custom
              sequencer pattern, it is stored locally in your own browser&apos;s{' '}
              <code className="text-[#EDE6D8] bg-[#12151A] px-1.5 py-0.5 rounded">localStorage</code>. You can clear it
              at any time using the preset delete button or your browser settings.
            </li>
            <li>
              <strong className="text-[#EDE6D8]">WebMIDI &amp; Audio:</strong> USB MIDI controller input and Web Audio
              synthesis run locally on your device. No audio or MIDI performance data is transmitted to our servers.
            </li>
            <li>
              <strong className="text-[#EDE6D8]">Social Video Recordings:</strong> The built-in 9:16 and 16:9 recorder
              renders video locally in your browser and downloads the file directly to your device.
            </li>
            <li>
              <strong className="text-[#EDE6D8]">Community Submissions &amp; Voting:</strong> If you publish a patch via{' '}
              <em>Submit Your Sound</em>, the patch name, chosen creator handle, category, description, synth
              parameters, remix lineage, and timestamp are stored on our server and displayed publicly (including via{' '}
              <code className="text-[#EDE6D8] bg-[#12151A] px-1.5 py-0.5 rounded">/p/&lt;id&gt;</code> share links). Please
              avoid entering personal contact details in public handle or description fields. An anonymous random token (
              <code className="text-[#EDE6D8] bg-[#12151A] px-1.5 py-0.5 rounded">modeld_voter_id_v1</code>) is stored
              in your browser solely to prevent duplicate votes.
            </li>
            <li>
              <strong className="text-[#EDE6D8]">Server Logs:</strong> Standard web server access logs (such as IP
              address, timestamp, and requested path) may be processed temporarily by our hosting infrastructure for
              security and uptime monitoring.
            </li>
          </ul>
        </section>

        {/* Terms & Conditions */}
        <section className="rounded-xl border border-[#353B46] bg-[#191D24]/95 p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#F5EFE6]">2. Terms &amp; Conditions of Usage</h2>
          <ul className="space-y-2.5 text-sm text-[#A8B0BD] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#EDE6D8]">Creative Ownership:</strong> You retain 100% ownership and full
              commercial and personal rights to any music, basslines, patches, sequences, and video recordings you create
              using SynthDepot.com and MODEL 2D WASM.
            </li>
            <li>
              <strong className="text-[#EDE6D8]">Open-Source Software:</strong> MODEL 2D WASM is provided free of charge
              and &ldquo;as is&rdquo; without warranties of any kind, express or implied, including fitness for a
              particular purpose or uninterrupted availability.
            </li>
            <li>
              <strong className="text-[#EDE6D8]">Hearing &amp; Equipment Safety:</strong> Real-time synthesizers with
              high-resonance filters and distortion can produce sudden loud peaks. Always check your output volume
              before putting on headphones or playing through studio monitors. We are not liable for hearing or hardware
              damage resulting from excessive playback levels.
            </li>
            <li>
              <strong className="text-[#EDE6D8]">Independent Project Notice:</strong> SynthDepot.com and MODEL 2D WASM
              are original open-source software by Darron H Lee, inspired by classic analog and acid synthesis
              topologies, and are not affiliated with, endorsed by, or directly copied from any hardware manufacturer.
            </li>
          </ul>
        </section>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
};
