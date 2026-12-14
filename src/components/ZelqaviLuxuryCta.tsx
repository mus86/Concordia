import { ExternalLink, Sparkles } from 'lucide-react';

const ZELQAVI_STUDIO_URL = 'https://mus86.github.io/ZELQAVI/';

export function ZelqaviLuxuryCta() {
  return (
    <section className="no-print relative overflow-hidden border-t-2 border-[#D4AF37]/50 bg-gradient-to-b from-[#13151C] via-[#090A0D] to-[#040507] px-4 py-12 text-center sm:px-6 lg:px-8">
      {/* Subtle radial 24K gold ambient glow behind the button */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 70% at 50% 55%, rgba(212, 175, 55, 0.16), transparent 70%)',
        }}
      />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center justify-center gap-4">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.3em] text-[#E6C25A]">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#D4AF37]" aria-hidden="true" />
          <span>Zelqavi Web Studio · CEO &amp; Founder: Muhammad Umar</span>
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#D4AF37]" aria-hidden="true" />
        </div>

        <a
          href={ZELQAVI_STUDIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative inline-flex w-full max-w-2xl items-center justify-center gap-3.5 overflow-hidden rounded-2xl border-2 border-[#D4AF37] bg-gradient-to-b from-[#1E202B] via-[#0C0D12] to-[#050608] px-7 py-4.5 text-[#FCE28B] ring-1 ring-inset ring-[#FFE89E]/25 shadow-[0_0_38px_-6px_rgba(212,175,55,0.52)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFE999] hover:text-[#FFF1B8] hover:shadow-[0_0_54px_0px_rgba(246,215,117,0.72)] active:translate-y-0 sm:w-auto sm:px-10 sm:py-5"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F6D775]/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
          />
          <Sparkles className="h-5 w-5 shrink-0 text-[#F6D775]" />
          <span className="whitespace-normal text-center font-display text-sm font-bold leading-snug tracking-wide sm:text-lg">
            Want a Futuristic Website? Visit Zelqavi Web Studio
          </span>
          <ExternalLink className="h-4 w-4 shrink-0 text-[#F6D775] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </section>
  );
}
