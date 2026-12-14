import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Compass,
  Eye,
  FlaskConical,
  FolderOpen,
  GraduationCap,
  Landmark,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { ACADEMIC_PROGRAMS, CAMPUS_IMAGES, DEFAULT_SECTIONS } from '../data/defaultData';
import type { Notice, PublicPage, SiteConfig, StaffPublic } from '../types/college';
import { ResilientImage } from './ResilientImage';

const LEGACY_NON_CREST_PATHS = [
  'bl_main.jpg',
  'facility_',
  'workshop_1.jpg',
  'gal_3.jpg',
  'principal_portrait_',
  'director_portrait_',
];

function resolveLeadershipCrest(url: string | undefined, fallback: string): string {
  if (!url || LEGACY_NON_CREST_PATHS.some((bad) => url.includes(bad))) {
    return fallback;
  }
  return url;
}

function getValidStaffCrest(member: StaffPublic): string {
  if (member.id === 'staff_pub_principal') return CAMPUS_IMAGES.principal;
  if (member.id === 'staff_pub_director' || member.id === 'staff_pub_vp') return CAMPUS_IMAGES.director;
  if (!member.photoUrl || LEGACY_NON_CREST_PATHS.some((bad) => member.photoUrl!.includes(bad))) {
    return '';
  }
  return member.photoUrl;
}

function getInitials(name: string): string {
  const words = name
    .replace(/^(prof\.|dr\.|mr\.|ms\.|mrs\.)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CC';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function BlackScholarCrestBadge({
  name,
  photoUrl,
  member,
}: {
  name: string;
  photoUrl?: string;
  member?: StaffPublic;
}) {
  const crestUrl = member ? getValidStaffCrest(member) : photoUrl;
  if (crestUrl) {
    return (
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#1F2937] bg-[#0B0C10] p-1 shadow-sm">
        <ResilientImage
          src={crestUrl}
          alt={`${name} Scholar Crest`}
          className="h-full w-full rounded-lg object-cover"
        />
      </div>
    );
  }
  return (
    <div
      className="relative flex h-16 w-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#D94E1F]/40 bg-gradient-to-br from-[#18181B] via-[#0B0C10] to-[#1F1713] text-center shadow-sm"
      aria-label={`${name} Scholar Emblem`}
    >
      <div className="pointer-events-none absolute inset-1 rounded-lg border border-amber-400/25" />
      <GraduationCap className="h-5 w-5 text-[#F59E0B]" />
      <span className="mt-0.5 font-display text-[10px] font-bold tracking-widest text-orange-200">
        {getInitials(name)}
      </span>
    </div>
  );
}

interface HomeViewProps {
  config: SiteConfig;
  notices: Notice[];
  onNavigate: (page: PublicPage) => void;
  onExploreAsGuest: () => void;
}

export function HomeView({ config, notices, onNavigate, onExploreAsGuest }: HomeViewProps) {
  const [selectedYear, setSelectedYear] = useState<'All' | '1st Year' | '2nd Year'>('All');

  return (
    <div className="bg-concordia-canvas text-[#111827]">
      {/* 1. 65% Upper Crisp White + 35% Lower Burnt Orange Signature Hero */}
      <section className="relative overflow-hidden border-b border-[#EAE3DA] bg-concordia-hero-surface">
        {/* Upper Crisp White Editorial Hero */}
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#EAE3DA] bg-white px-3 py-1.5 shadow-2xs">
                <img
                  src={CAMPUS_IMAGES.logo}
                  alt="Concordia College Logo"
                  className="h-6 w-auto object-contain"
                />
              </div>
              <div className="inline-flex items-center gap-2 rounded-md border border-[#D94E1F]/25 bg-[#FFF4EE] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#B83B14]">
                Concordia College Sahiwal · A Project of Beaconhouse
              </div>
            </div>
            <h1 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-[#111827] sm:text-5xl lg:text-[3.25rem]">
              {config.heroTitle}
            </h1>
            <p className="mt-4 font-editorial text-xl italic font-semibold text-[#D94E1F] sm:text-2xl">
              {config.tagline}
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4B5563]">
              {config.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D94E1F] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(217,78,31,0.5)] transition-all hover:bg-[#B83B14] whitespace-nowrap shrink-0"
              >
                Apply for Admissions
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#111827]/15 bg-white px-5 py-3.5 text-sm font-semibold text-[#111827] shadow-xs transition-colors hover:border-[#D94E1F] hover:text-[#D94E1F] whitespace-nowrap shrink-0"
              >
                Student &amp; Faculty Portal
              </button>
              <button
                type="button"
                onClick={onExploreAsGuest}
                className="inline-flex items-center gap-2 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-4 py-3.5 text-sm font-semibold text-[#4B5563] transition-colors hover:border-[#D94E1F]/45 hover:text-[#B83B14] whitespace-nowrap shrink-0"
              >
                <Eye className="h-4 w-4 text-[#D94E1F]" />
                Explore as Guest
              </button>
            </div>
          </motion.div>

          {/* Right Authentic Concordia Campus Collage */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="grid gap-3.5 rounded-3xl border border-[#EAE3DA] bg-white p-3.5 shadow-[0_24px_60px_-24px_rgba(17,24,39,0.16)] sm:grid-cols-12">
              <div className="relative overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7] sm:col-span-12">
                <ResilientImage
                  src={CAMPUS_IMAGES.hero}
                  alt="Concordia College Sahiwal Smart Classroom Lecture"
                  className="h-60 w-full object-cover sm:h-68"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-200">
                    Authentic Campus Life
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold">
                    Concordia Smart Classrooms &amp; Conceptual Lectures
                  </p>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] sm:col-span-4">
                <ResilientImage
                  src={CAMPUS_IMAGES.labs}
                  alt="Concordia Chemistry Laboratory"
                  className="h-32 w-full object-cover"
                />
                <div className="border-t border-[#EAE3DA] bg-white px-3 py-2">
                  <p className="text-xs font-bold text-[#111827]">Science Labs</p>
                  <p className="text-[11px] text-[#6B7280]">BISE Practicals</p>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] sm:col-span-4">
                <ResilientImage
                  src={CAMPUS_IMAGES.library}
                  alt="Concordia Central Library"
                  className="h-32 w-full object-cover"
                />
                <div className="border-t border-[#EAE3DA] bg-white px-3 py-2">
                  <p className="text-xs font-bold text-[#111827]">Central Library</p>
                  <p className="text-[11px] text-[#6B7280]">MDCAT &amp; ECAT</p>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] sm:col-span-4">
                <ResilientImage
                  src={CAMPUS_IMAGES.quad}
                  alt="Concordia Convocation Honors"
                  className="h-32 w-full object-cover"
                />
                <div className="border-t border-[#EAE3DA] bg-white px-3 py-2">
                  <p className="text-xs font-bold text-[#111827]">Honors &amp; Sports</p>
                  <p className="text-[11px] text-[#6B7280]">BISE Achievers</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Lower 35% Burnt Orange Institutional Operational Ribbon */}
        <div className="bg-concordia-orange-luxury text-white">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 text-xs sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            <div className="flex items-center justify-between border-b border-white/15 pb-2 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
              <span className="text-orange-100">Admissions</span>
              <span className="font-semibold text-white">Session 2026–2027 Open</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/15 pb-2 sm:border-b-0 lg:border-r sm:pb-0 lg:pr-4">
              <span className="text-orange-100">Wings</span>
              <span className="font-semibold text-white">1st Year &amp; 2nd Year</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/15 pb-2 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
              <span className="text-orange-100">Flagship</span>
              <span className="font-semibold text-white">76 Pakpattan Road, Sahiwal</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-orange-100">Helpline · Powered by Zelqavi Web Studio</span>
              <span className="font-mono font-bold tabular-nums text-white">{config.contactPhone}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Welcome & About Our College Summary (Crisp White Gallery Card) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-[#EAE3DA] bg-white p-7 sm:p-9 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
                About Our College
              </p>
              <h2 className="mt-3 font-display text-2xl font-bold text-[#111827] sm:text-4xl">
                {config.welcomeTitle}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#374151]">
                {config.welcomeMessage}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#6B7280]">
                {config.history}
              </p>
            </div>

            <div className="mt-8 grid gap-6 border-t border-[#EAE3DA] pt-8 sm:grid-cols-3">
              <div>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#D94E1F]">98.4%</p>
                <p className="mt-1 text-xs font-medium text-[#6B7280]">BISE Board Pass Ratio</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#D94E1F]">1st &amp; 2nd</p>
                <p className="mt-1 text-xs font-medium text-[#6B7280]">Dedicated Year Wings</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#D94E1F]">8+ Campuses</p>
                <p className="mt-1 text-xs font-medium text-[#6B7280]">Punjab Concordia Network</p>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#D94E1F] transition-colors hover:text-[#9A3412]"
              >
                Explore Faculty, Labs &amp; Heritage
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[360px] overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white shadow-md">
              <ResilientImage
                src={CAMPUS_IMAGES.campusGate}
                alt="Concordia Scholars and Faculty Assembly"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#7C2D12]/90 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-orange-200">
                  Beaconhouse Academic Heritage
                </p>
                <p className="mt-1 font-display text-lg font-bold text-white">
                  Mentored Scholars, Disciplined Culture &amp; Top Board Distinctions
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Campus Chronicle Strip — Authentic Concordia Photography */}
        <div className="mt-12 border-t border-[#EAE3DA] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
                Campus Life &amp; Distinctions
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#111827]">
                Inside Concordia College Sahiwal
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D94E1F] hover:text-[#9A3412]"
            >
              Open Full Photo Gallery
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { img: CAMPUS_IMAGES.achiever2, fig: 'Fig. 01 · Board Toppers', title: 'BISE Position Holders' },
              { img: CAMPUS_IMAGES.stageEvent, fig: 'Fig. 02 · Annual Stage', title: 'Declamation & Honors Night' },
              { img: CAMPUS_IMAGES.sports, fig: 'Fig. 03 · Athletics', title: 'Inter-Campus Sports Gala' },
              { img: CAMPUS_IMAGES.speaker, fig: 'Fig. 04 · Mentorship', title: 'Scholar Guidance Seminars' },
            ].map((item) => (
              <button
                key={item.fig}
                type="button"
                onClick={() => onNavigate('gallery')}
                className="group overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white text-left transition-all hover:border-[#D94E1F]/50 hover:shadow-md"
              >
                <div className="overflow-hidden">
                  <ResilientImage
                    src={item.img}
                    alt={item.title}
                    className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-[#D94E1F]">{item.fig}</p>
                  <p className="mt-0.5 font-display text-sm font-bold text-[#111827]">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Principal & College Director Leadership Messages — Black Scholar Crests */}
      <section className="border-y border-[#EAE3DA] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
              Institutional Leadership
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#111827] sm:text-3xl">
              Stewardship &amp; Academic Vision
            </h2>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Principal — Black Scholar Crest */}
            <article className="grid overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7] shadow-xs sm:grid-cols-12">
              <div className="flex items-center justify-center bg-[#0B0C10] p-6 sm:col-span-5">
                <ResilientImage
                  src={resolveLeadershipCrest(config.principalPhoto, CAMPUS_IMAGES.principal)}
                  alt={`${config.principalName} Black Scholar Crest`}
                  className="h-48 w-48 rounded-xl object-contain sm:h-52 sm:w-52"
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:col-span-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">
                    Principal’s Welcome
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold text-[#111827]">
                    {config.principalName}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#6B7280]">{config.principalTitle}</p>
                  <p className="mt-4 font-editorial text-lg italic leading-relaxed text-[#374151]">
                    “{config.principalMessage}”
                  </p>
                </div>
              </div>
            </article>

            {/* College Director Shahzad — Black Scholar Crest */}
            <article className="grid overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7] shadow-xs sm:grid-cols-12">
              <div className="flex items-center justify-center bg-[#0B0C10] p-6 sm:col-span-5">
                <ResilientImage
                  src={resolveLeadershipCrest(config.directorPhoto, CAMPUS_IMAGES.director)}
                  alt={`${config.directorName} Black Scholar Crest`}
                  className="h-48 w-48 rounded-xl object-contain sm:h-52 sm:w-52"
                />
              </div>
              <div className="flex flex-col justify-between p-6 sm:col-span-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">
                    College Director’s Note
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold text-[#111827]">
                    {config.directorName}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#6B7280]">{config.directorTitle}</p>
                  <p className="mt-4 font-editorial text-lg italic leading-relaxed text-[#374151]">
                    “{config.directorMessage}”
                  </p>
                </div>
              </div>
            </article>
          </div>

          {/* Lower Burnt Orange Vision, Mission, Values Signature Strip */}
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-[#D94E1F] to-[#B83B14] p-6 text-white shadow-sm">
              <Compass className="h-5 w-5 text-orange-100" />
              <h3 className="mt-3 font-display text-lg font-bold text-white">Our Vision</h3>
              <p className="mt-2 text-sm leading-relaxed text-orange-50">{config.vision}</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#B83B14] to-[#9A3412] p-6 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5 text-orange-100" />
              <h3 className="mt-3 font-display text-lg font-bold text-white">Our Mission</h3>
              <p className="mt-2 text-sm leading-relaxed text-orange-50">{config.mission}</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#9A3412] to-[#7C2D12] p-6 text-white shadow-sm">
              <Landmark className="h-5 w-5 text-orange-100" />
              <h3 className="mt-3 font-display text-lg font-bold text-white">Digital Governance</h3>
              <p className="mt-2 text-sm leading-relaxed text-orange-50">
                Every 1st Year and 2nd Year section operates with daily digital attendance, verified result cards, and section-specific communication.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Academic Programs: 1st Year & 2nd Year */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
              Intermediate Curriculum
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#111827] sm:text-3xl">
              Academic Programs — 1st Year &amp; 2nd Year
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-[#EAE3DA] bg-white p-1 self-start shadow-xs">
            {(
              [
                { id: 'All', label: 'All Wings (I1–I7 & K1–K7)' },
                { id: '1st Year', label: '1st Year (I1–I7)' },
                { id: '2nd Year', label: '2nd Year (K1–K7)' },
              ] as const
            ).map((yr) => (
              <button
                key={yr.id}
                type="button"
                onClick={() => setSelectedYear(yr.id)}
                className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedYear === yr.id
                    ? 'bg-[#D94E1F] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {yr.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {ACADEMIC_PROGRAMS.map((prog, index) => (
            <div
              key={prog.code}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white transition-all hover:border-[#D94E1F]/50 hover:shadow-md"
            >
              <div className="grid sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <ResilientImage
                    src={prog.image}
                    alt={prog.code}
                    className="h-48 w-full object-cover sm:h-full"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:col-span-8">
                  <div>
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <span className="font-medium text-[#6B7280]">0{index + 1}. Intermediate</span>
                      <span className="font-semibold text-[#D94E1F]">{prog.sections}</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-[#111827]">
                      {prog.code}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{prog.outcome}</p>
                    <p className="mt-3 text-xs leading-relaxed text-[#6B7280]">
                      <span className="font-semibold text-[#111827]">Core Subjects: </span>
                      {prog.subjects.join(' · ')}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#EAE3DA] pt-4 text-xs">
                    <span className="font-medium text-[#6B7280]">{prog.duration}</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('admissions')}
                      className="font-bold text-[#D94E1F] hover:text-[#9A3412]"
                    >
                      Apply Now →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Official Section Structure (1st Year I1-I7 Separate + 2nd Year K1/K2 Merged, K3-K7 Separate) */}
        <div className="mt-10 space-y-8 rounded-2xl border border-[#EAE3DA] bg-white/95 p-6 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE3DA] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D94E1F]">
                Official Intermediate Section Directory
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-[#111827]">
                1st Year (I1–I7 Separate) &amp; 2nd Year (K1–K2 Merged · K3–K7 Separate)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sections')}
              className="rounded-md border border-[#D94E1F] bg-[#FFF4EE] px-3.5 py-1.5 text-xs font-bold text-[#B83B14] transition-colors hover:bg-[#D94E1F] hover:text-white"
            >
              Open Classes Page →
            </button>
          </div>

          {(selectedYear === 'All' || selectedYear === '1st Year') && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111827]">
                  <FolderOpen className="h-4 w-4 text-[#D94E1F]" />
                  1st Year Folder (I1 to I7) — All Separate Sections
                </h4>
                <span className="rounded-md bg-[#FAF9F7] px-2.5 py-1 text-[11px] font-semibold text-[#4B5563] border border-[#EAE3DA]">
                  I1 Pre-Med · I2–I3 Pre-Eng · I4–I5 ICS · I6–I7 Other
                </span>
              </div>
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {DEFAULT_SECTIONS.filter((sec) => sec.year === '1st Year').map((sec) => (
                  <div
                    key={sec.id}
                    className="flex flex-col justify-between rounded-xl border border-[#EAE3DA] bg-[#FAF9F7] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-8 min-w-[2.25rem] items-center justify-center rounded-lg bg-[#D94E1F] px-2 font-mono text-xs font-bold text-white">
                          {sec.name}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                          Separate
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-bold text-[#111827]">{sec.stream}</p>
                      <p className="mt-1 text-[11px] text-[#6B7280]">{sec.room}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(selectedYear === 'All' || selectedYear === '2nd Year') && (
            <div className={selectedYear === 'All' ? 'border-t border-[#EAE3DA] pt-6' : ''}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="inline-flex items-center gap-2 font-display text-base font-bold text-[#111827]">
                  <FolderOpen className="h-4 w-4 text-[#D94E1F]" />
                  2nd Year Folder (K1 to K7) — K1 &amp; K2 Merged, K3–K7 Separate
                </h4>
                <span className="rounded-md bg-[#FFF4EE] px-2.5 py-1 text-[11px] font-semibold text-[#B83B14] border border-[#D94E1F]/25">
                  K1 &amp; K2 Merged · Class Incharge: Mr. Imtiaz
                </span>
              </div>
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {DEFAULT_SECTIONS.filter((sec) => sec.year === '2nd Year').map((sec) => {
                  const isMergedK = sec.name === 'K1' || sec.name === 'K2';
                  return (
                    <div
                      key={sec.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 ${
                        isMergedK
                          ? 'border-[#D94E1F]/35 bg-gradient-to-br from-white to-[#FFF4EE]'
                          : 'border-[#EAE3DA] bg-[#FAF9F7]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex h-8 min-w-[2.25rem] items-center justify-center rounded-lg bg-[#D94E1F] px-2 font-mono text-xs font-bold text-white">
                            {sec.name}
                          </span>
                          {isMergedK ? (
                            <span className="rounded bg-[#FFF4EE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B83B14] border border-[#D94E1F]/25">
                              Merged K1 &amp; K2
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                              Separate
                            </span>
                          )}
                        </div>
                        <p className="mt-3 text-sm font-bold text-[#111827]">{sec.stream}</p>
                        <p className="mt-1 text-[11px] text-[#6B7280]">{sec.room}</p>
                      </div>

                      {sec.inchargeName ? (
                        <p className="mt-3 border-t border-[#EAE3DA] pt-2.5 text-xs font-semibold text-[#9A3412]">
                          Class Incharge: {sec.inchargeName}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Latest News & Announcements + Lower Orange Admissions Highlight */}
      <section className="border-t border-[#EAE3DA] bg-white py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
                  Campus Bulletin
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#111827]">
                  Latest News &amp; Announcements
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="text-xs font-bold text-[#D94E1F] hover:text-[#9A3412] whitespace-nowrap shrink-0"
              >
                Admissions Desk →
              </button>
            </div>

            <div className="mt-6 divide-y divide-[#EAE3DA] rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7]">
              {notices.slice(0, 5).map((notice) => (
                <article key={notice.id} className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                    <span className="font-bold text-[#D94E1F]">{notice.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{notice.publishedDate}</span>
                    {notice.pinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="rounded bg-[#FFF4EE] px-2 py-0.5 font-semibold text-[#B83B14]">
                          Priority Notice
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                    {notice.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                    {notice.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Admissions & Location Highlight Card — Burnt Orange Signature */}
          <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#D94E1F] via-[#B83B14] to-[#8C2D0E] p-7 text-white shadow-lg lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-100">
                Visit &amp; Enroll
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                Admissions &amp; Campus Locator
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-orange-50/95">
                {config.admissionStatus}. Merit scholarships are awarded on BISE Matriculation scores and entry assessments across all Sahiwal and Punjab campuses.
              </p>

              <dl className="mt-6 space-y-4 border-t border-white/20 pt-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                  <div>
                    <dt className="text-xs text-orange-100">Flagship Sahiwal Address</dt>
                    <dd className="font-medium text-white">{config.address}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                  <div>
                    <dt className="text-xs text-orange-100">Admissions Office</dt>
                    <dd className="font-mono font-bold tabular-nums text-white">{config.contactPhone}</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onNavigate('locations')}
                className="rounded-lg border border-white/35 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
              >
                All Punjab Branches
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#B83B14] shadow-sm transition-colors hover:bg-orange-50 whitespace-nowrap"
              >
                Submit Application
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

interface AboutViewProps {
  config: SiteConfig;
  staffPublic: StaffPublic[];
  onNavigate: (page: PublicPage) => void;
}

export function AboutView({ config, staffPublic, onNavigate }: AboutViewProps) {
  const [staffFilter, setStaffFilter] = useState<'all' | 'leadership' | 'faculty' | 'admin_staff'>('all');

  const filteredStaff = staffPublic.filter((s) =>
    staffFilter === 'all' ? true : s.category === staffFilter,
  );

  return (
    <div className="bg-concordia-canvas text-[#111827]">
      {/* Upper Crisp White Header Banner */}
      <section className="border-b border-[#EAE3DA] bg-concordia-hero-surface py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg border border-[#EAE3DA] bg-white px-3 py-1.5 shadow-2xs">
              <img
                src={CAMPUS_IMAGES.logo}
                alt="Concordia College Logo"
                className="h-6 w-auto object-contain"
              />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D94E1F]">
              Institutional Profile · Powered by Zelqavi Web Studio
            </p>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#111827] sm:text-5xl">
            About Concordia College Sahiwal
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4B5563]">
            {config.history}
          </p>
        </div>
      </section>

      {/* Leadership Trio: Director Shahzad, Principal Irfan Ahmad, Vice Principal Mr. Imran — Black Scholar Crests */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
          Executive &amp; Academic Administration
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-[#111827] sm:text-3xl">
          Principal, College Director &amp; Vice Principal
        </h2>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white shadow-sm">
            <div className="flex h-60 items-center justify-center bg-[#0B0C10] p-6">
              <ResilientImage
                src={resolveLeadershipCrest(config.directorPhoto, CAMPUS_IMAGES.director)}
                alt={`${config.directorName} Black Scholar Crest`}
                className="h-44 w-44 rounded-xl object-contain"
              />
            </div>
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">College Director</p>
              <h3 className="mt-1 font-display text-xl font-bold text-[#111827]">
                {config.directorName}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">{config.directorMessage}</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white shadow-sm">
            <div className="flex h-60 items-center justify-center bg-[#0B0C10] p-6">
              <ResilientImage
                src={resolveLeadershipCrest(config.principalPhoto, CAMPUS_IMAGES.principal)}
                alt={`${config.principalName} Black Scholar Crest`}
                className="h-44 w-44 rounded-xl object-contain"
              />
            </div>
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">Principal</p>
              <h3 className="mt-1 font-display text-xl font-bold text-[#111827]">
                {config.principalName}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">{config.principalMessage}</p>
            </div>
          </div>

          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white shadow-sm">
            <div>
              <div className="flex h-60 items-center justify-center bg-[#0B0C10] p-6">
                <ResilientImage
                  src={CAMPUS_IMAGES.director}
                  alt={`${config.vicePrincipalName} Scholar Crest`}
                  className="h-44 w-44 rounded-xl object-contain opacity-95"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">Vice Principal</p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#111827]">
                  {config.vicePrincipalName}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">{config.vicePrincipalBio}</p>
              </div>
            </div>
            <div className="mx-6 mb-6 rounded-xl border border-[#D94E1F]/20 bg-[#FFF4EE] p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#B83B14]">Core Values</p>
              <p className="mt-1.5 text-sm font-medium text-[#7C2D12]">
                Academic Integrity · Empirical Curiosity · Punctuality · Character Formation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities: Labs, Library, Classrooms & Events — Original Concordia Photography */}
      <section className="border-y border-[#EAE3DA] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
                Campus Infrastructure
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#111827] sm:text-3xl">
                Laboratories, Library &amp; Campus Facilities
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="text-xs font-bold text-[#D94E1F] hover:text-[#9A3412]"
            >
              View All Campus Photographs →
            </button>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <article className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7]">
              <ResilientImage
                src={CAMPUS_IMAGES.labs}
                alt="Concordia Science and Chemistry Laboratories"
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D94E1F]">
                  <FlaskConical className="h-4 w-4" />
                  <span>Science &amp; Computing Labs</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                  Physics, Chemistry, Biology &amp; ICS Labs
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  Equipped for BISE practical examinations with dedicated workstations, optical benches, titration bays, and high-speed computing networks.
                </p>
              </div>
            </article>

            <article className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7]">
              <ResilientImage
                src={CAMPUS_IMAGES.library}
                alt="Concordia Central Reference Library"
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D94E1F]">
                  <BookOpen className="h-4 w-4" />
                  <span>Library &amp; Multimedia Rooms</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                  Central Reference Library &amp; Smart Classrooms
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  Air-conditioned lecture halls, curated MDCAT/ECAT/NET preparation archives, and quiet study bays supervised by academic counselors.
                </p>
              </div>
            </article>

            <article className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7]">
              <ResilientImage
                src={CAMPUS_IMAGES.sports}
                alt="Concordia Sports and Student Honors"
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D94E1F]">
                  <Award className="h-4 w-4" />
                  <span>Achievements &amp; Co-Curriculars</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                  Sports, Debates &amp; Board Distinctions
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  Annual Honors Convocation, Inter-Concordia Sports Gala, parliamentary debates, and top BISE Sahiwal merit scholarship awards.
                </p>
              </div>
            </article>

            <article className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7]">
              <ResilientImage
                src={CAMPUS_IMAGES.bookshop}
                alt="Concordia Academic Bookshop"
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <p className="text-xs font-semibold text-[#D94E1F]">Campus Bookshop</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                  Academic Press &amp; Stationery
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  On-campus access to prescribed BISE textbooks, practical manuals, past-paper compendiums, and college stationery.
                </p>
              </div>
            </article>

            <article className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7]">
              <ResilientImage
                src={CAMPUS_IMAGES.cafeteria}
                alt="Concordia Student Café"
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <p className="text-xs font-semibold text-[#D94E1F]">Student Commons</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                  Hygienic Campus Café &amp; Courtyard
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  Clean, supervised refreshment lounge designed for scholar relaxation between morning classes and afternoon practicals.
                </p>
              </div>
            </article>

            <article className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7]">
              <ResilientImage
                src={CAMPUS_IMAGES.quad}
                alt="Concordia Convocation Honors"
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <p className="text-xs font-semibold text-[#D94E1F]">Honors Convocation</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                  Merit Awards &amp; Top Scorers
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  Celebrating top BISE Sahiwal scholars with gold medals, merit certificates, and university counseling support.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Faculty & Administrative Staff Directory */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E1F]">
              Departments &amp; Mentors
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#111827] sm:text-3xl">
              Faculty &amp; Administrative Staff
            </h2>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-lg border border-[#EAE3DA] bg-white p-1">
            {(
              [
                { id: 'all', label: 'All Staff' },
                { id: 'leadership', label: 'Leadership' },
                { id: 'faculty', label: 'Faculty' },
                { id: 'admin_staff', label: 'Administration' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStaffFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  staffFilter === tab.id
                    ? 'bg-[#D94E1F] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStaff.map((member) => {
            const categoryLabel =
              member.category === 'leadership'
                ? 'Leadership'
                : member.category === 'admin_staff'
                  ? 'Administration'
                  : 'Faculty';
            return (
              <div
                key={member.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAE3DA] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <BlackScholarCrestBadge name={member.name} member={member} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[#D94E1F]">
                        {member.department} · {categoryLabel}
                      </p>
                      <h3 className="mt-0.5 truncate font-display text-base font-bold text-[#111827]">
                        {member.name}
                      </h3>
                      <p className="text-xs font-medium text-[#4B5563]">{member.designation}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs font-semibold text-[#9A3412]">{member.qualification}</p>
                  {member.bio && (
                    <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">{member.bio}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Lower Burnt Orange Departments Banner */}
        <div className="mt-14 rounded-2xl bg-concordia-orange-luxury p-7 text-white shadow-md">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: FlaskConical, title: 'Natural Sciences', detail: 'Physics, Chemistry & Biology Wings' },
              { icon: Building2, title: 'Computer Science', detail: 'ICS Programming & Hardware Labs' },
              { icon: BookOpen, title: 'Commerce & Math', detail: 'I.Com Accounting & Quantitative Math' },
              { icon: Award, title: 'Humanities', detail: 'English Literature, Urdu & Civics' },
            ].map((dept) => (
              <div key={dept.title} className="flex items-start gap-3">
                <dept.icon className="mt-0.5 h-5 w-5 shrink-0 text-orange-100" />
                <div>
                  <h4 className="text-sm font-bold text-white">{dept.title}</h4>
                  <p className="mt-0.5 text-xs text-orange-100/90">{dept.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-end border-t border-white/20 pt-5">
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[#B83B14] hover:bg-orange-50"
            >
              Apply to Join Concordia Sahiwal
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
