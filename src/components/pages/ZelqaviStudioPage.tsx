import { motion } from 'motion/react';
import {
  ArrowLeft,
  Code2,
  Cpu,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { PublicPage } from '../../types/college';

interface ZelqaviStudioPageProps {
  onNavigate: (page: PublicPage) => void;
}

const CAPABILITIES = [
  {
    icon: Sparkles,
    title: 'Futuristic Luxury Web Design',
    detail:
      'Bespoke architectural interfaces, bespoke motion choreography, and responsive typography engineered to elevate schools, colleges, and modern brands.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Digital Portals',
    detail:
      'Secure student, teacher, and administrator workspaces with attendance registers, exam result cards, admission inboxes, and live class messaging.',
  },
  {
    icon: Zap,
    title: 'Silky-Smooth Performance',
    detail:
      'Zero-lag transitions, instant page switching, offline-resilient assets, and crisp layout engineering across desktop and mobile devices.',
  },
  {
    icon: Layers,
    title: 'Full CMS & Institutional Scaling',
    detail:
      'Manage faculty profiles, photo galleries, branch locators, announcements, and class structures directly from a unified dashboard.',
  },
];

export function ZelqaviStudioPage({ onNavigate }: ZelqaviStudioPageProps) {
  return (
    <div className="min-h-[82vh] bg-[#0B0C10] text-white">
      {/* Luxury Obsidian & Gold Hero */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/30 bg-gradient-to-b from-[#07080B] via-[#0E1016] to-[#12131A] py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(212, 175, 55, 0.16), transparent 65%)',
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-[#171922] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.24em] text-[#F6D775]">
              <Sparkles className="h-3.5 w-3.5 text-[#F6D775]" />
              Zelqavi Web Studio
            </span>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F6D775] hover:border-[#F6D775] hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Concordia College
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 max-w-3xl"
          >
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#D4AF37]">
              CEO &amp; Founder: Muhammad Umar
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Futuristic Websites &amp; <span className="text-[#F6D775]">Luxury Digital Systems</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
              Zelqavi Web Studio crafts next-generation institutional websites, interactive portals, and high-precision brand experiences—built from the ground up for speed, visual prestige, and complete administrative control.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <a
                href="https://mus86.github.io/ZELQAVI/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37] bg-gradient-to-r from-[#D4AF37] via-[#F6D775] to-[#C59B27] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#0B0C10] shadow-lg transition-all hover:brightness-110"
              >
                <Globe className="h-4 w-4" />
                Visit Official Zelqavi Web Studio Website
              </a>
              <button
                type="button"
                onClick={() => onNavigate('sections')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#15171F] px-5 py-3.5 text-xs font-semibold text-[#F6D775] hover:border-[#F6D775]"
              >
                <Code2 className="h-4 w-4" />
                Explore Live Class Messaging System
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#D4AF37]">
            Studio Engineering Standards
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            What Zelqavi Web Studio Builds
          </h2>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="rounded-2xl border border-[#D4AF37]/25 bg-[#12141B] p-6 shadow-sm transition-colors hover:border-[#D4AF37]/60"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#1B1E28] text-[#F6D775]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-white">{cap.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">{cap.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Showcase Banner */}
        <div className="mt-12 rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#161822] via-[#101219] to-[#0B0C10] p-7 sm:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#F6D775]">
                <Cpu className="h-4 w-4" />
                Featured Flagship Deployment
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-white">
                Concordia College Sahiwal · Powered by Zelqavi Web Studio
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                Complete institutional website featuring separated pages for Admissions, Punjab Branch Locator, Photo Gallery, 1st &amp; 2nd Year Class Folders, real-time WhatsApp-style section messaging, and a full Super Admin management portal.
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37] bg-[#0B0C10] px-5 py-3 text-xs font-bold text-[#F6D775] hover:bg-[#1A1D28]"
              >
                <ArrowLeft className="h-4 w-4" />
                Return to Concordia Home
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
