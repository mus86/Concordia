import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarCheck,
  Eye,
  FileText,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ACADEMIC_PROGRAMS, CAMPUS_IMAGES } from '../data/defaultData';
import type { Branch, GalleryItem, Notice, PublicPage, SiteConfig } from '../types/college';

interface GuestExplorerViewProps {
  config: SiteConfig;
  branches: Branch[];
  gallery: GalleryItem[];
  notices: Notice[];
  onNavigate: (page: PublicPage) => void;
  onExitGuestToSignIn: () => void;
}

const LOCKED_MODULES = [
  {
    icon: Users,
    title: 'Private Section Rosters & Classrooms',
    detail: '1st Year (I1–I7) & 2nd Year (K1–K7) student rosters, personal profiles, and classroom rooms require verified enrollment.',
  },
  {
    icon: MessageSquare,
    title: 'Section-Isolated Real-Time Chat',
    detail: 'Classroom discussions, teacher notes, and study files are strictly private to section members.',
  },
  {
    icon: CalendarCheck,
    title: 'Daily Attendance Registers',
    detail: 'Individual attendance records, percentages, and faculty registers require student or staff ID.',
  },
  {
    icon: FileText,
    title: 'Leave Requests & Result Cards',
    detail: 'Leave approvals and official examination transcripts are restricted to authenticated accounts.',
  },
];

export function GuestExplorerView({
  config,
  branches,
  gallery,
  notices,
  onNavigate,
  onExitGuestToSignIn,
}: GuestExplorerViewProps) {
  return (
    <div className="bg-concordia-canvas text-[#111827]">
      {/* Upper 65% Crisp White Header & Guest Capabilities */}
      <section className="border-b border-[#EAE3DA] bg-concordia-hero-surface py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#EAE3DA] pb-8 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center rounded-lg border border-[#EAE3DA] bg-white px-2.5 py-1 shadow-2xs">
                  <img
                    src={CAMPUS_IMAGES.logo}
                    alt="Concordia College Logo"
                    className="h-6 w-auto object-contain"
                  />
                </div>
                <span className="inline-flex items-center gap-2 rounded-md border border-[#D94E1F]/30 bg-[#FFF4EE] px-3 py-1 text-xs font-semibold text-[#B83B14]">
                  <Eye className="h-3.5 w-3.5" />
                  Guest Explorer Mode · Public Read-Only Access
                </span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold text-[#111827] sm:text-4xl">
                Explore {config.collegeName} as Guest
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
                Welcome! You can freely inspect our campus overview, leadership &amp; faculty directory, photo gallery, academic wings, Punjab branch locator, and admissions guide—without entering any private class or section.
              </p>
            </div>

            <button
              type="button"
              onClick={onExitGuestToSignIn}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D94E1F] px-5 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#B83B14] whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="h-4 w-4" />
              Sign In with Student / Staff / Admin ID
            </button>
          </div>

          {/* Unlocked Public Destinations */}
          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
              Unlocked for Guest Exploration
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="group flex flex-col justify-between rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-5 text-left transition-all hover:border-[#D94E1F]/60 hover:bg-white hover:shadow-md"
              >
                <div>
                  <BookOpen className="h-5 w-5 text-[#D94E1F]" />
                  <h2 className="mt-3 font-display text-base font-bold text-[#111827]">
                    About &amp; Faculty
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                    Principal Irfan Ahmad, Vice Principal Mr. Imran &amp; Director Shahzad.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#D94E1F] group-hover:translate-x-0.5 transition-transform">
                  Open About <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('sections')}
                className="group flex flex-col justify-between rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-5 text-left transition-all hover:border-[#D94E1F]/60 hover:bg-white hover:shadow-md"
              >
                <div>
                  <Users className="h-5 w-5 text-[#D94E1F]" />
                  <h2 className="mt-3 font-display text-base font-bold text-[#111827]">
                    Classes &amp; Folders
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                    Browse 1st Year Folder (I1–I7) &amp; 2nd Year Folder (K1–K2 Merged, K3–K7).
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#D94E1F] group-hover:translate-x-0.5 transition-transform">
                  Open Classes Page <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="group flex flex-col justify-between rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-5 text-left transition-all hover:border-[#D94E1F]/60 hover:bg-white hover:shadow-md"
              >
                <div>
                  <ImageIcon className="h-5 w-5 text-[#D94E1F]" />
                  <h2 className="mt-3 font-display text-base font-bold text-[#111827]">
                    Photo Gallery ({gallery.length})
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                    Authentic Concordia classrooms, chemistry labs, library, and events.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#D94E1F] group-hover:translate-x-0.5 transition-transform">
                  Browse Photos <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('locations')}
                className="group flex flex-col justify-between rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-5 text-left transition-all hover:border-[#D94E1F]/60 hover:bg-white hover:shadow-md"
              >
                <div>
                  <Building2 className="h-5 w-5 text-[#D94E1F]" />
                  <h2 className="mt-3 font-display text-base font-bold text-[#111827]">
                    Punjab Campuses ({branches.length})
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                    Sahiwal flagship campus locator and Punjab Concordia branches map.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#D94E1F] group-hover:translate-x-0.5 transition-transform">
                  View Map <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="group flex flex-col justify-between rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-5 text-left transition-all hover:border-[#D94E1F]/60 hover:bg-white hover:shadow-md"
              >
                <div>
                  <Award className="h-5 w-5 text-[#D94E1F]" />
                  <h2 className="mt-3 font-display text-base font-bold text-[#111827]">
                    Admissions &amp; Notices ({notices.length})
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                    1st &amp; 2nd Year merit scholarships, prospectus, and online application.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#D94E1F] group-hover:translate-x-0.5 transition-transform">
                  Apply Now <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            </div>

            {/* Public Programs Summary */}
            <div className="mt-8 rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#111827]">
                  Intermediate Wings Overview — 1st Year (I1–I7) &amp; 2nd Year (K1–K7)
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('sections')}
                  className="text-xs font-semibold text-[#D94E1F] hover:underline"
                >
                  Open Classes Page →
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {ACADEMIC_PROGRAMS.map((prog) => (
                  <div key={prog.code} className="rounded-lg border border-[#EAE3DA] bg-white p-3.5">
                    <p className="font-display text-sm font-bold text-[#111827]">{prog.code}</p>
                    <p className="mt-1 text-[11px] font-medium text-[#D94E1F]">{prog.duration}</p>
                    <p className="mt-1.5 text-xs text-[#6B7280]">{prog.outcome}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lower 35% Luxury Burnt Orange Section: Strictly Locked Class Modules */}
      <section className="bg-concordia-orange-luxury py-12 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-100">
                Strict Classroom Isolation · Powered by Zelqavi Web Studio
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                Restricted Portal Areas (Locked for Guests)
              </h2>
              <p className="mt-1 text-sm text-orange-50/90">
                Guests cannot view or enter any class, section roster, section chat, attendance register, or student result card.
              </p>
            </div>
            <button
              type="button"
              onClick={onExitGuestToSignIn}
              className="rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[#B83B14] shadow-sm transition-colors hover:bg-orange-50 whitespace-nowrap shrink-0"
            >
              Unlock with College Account
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LOCKED_MODULES.map((mod) => (
              <div
                key={mod.title}
                className="rounded-xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <mod.icon className="h-5 w-5 text-orange-100" />
                  <span className="inline-flex items-center gap-1 rounded bg-black/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-orange-100">
                    <Lock className="h-3 w-3" />
                    Locked
                  </span>
                </div>
                <h3 className="mt-3 font-display text-sm font-bold text-white">{mod.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-orange-100/90">{mod.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
