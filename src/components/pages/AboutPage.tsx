import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  FlaskConical,
  GraduationCap,
} from 'lucide-react';
import { CAMPUS_IMAGES } from '../../data/defaultData';
import type { PublicPage, SiteConfig, StaffPublic } from '../../types/college';
import { ResilientImage } from '../ResilientImage';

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

interface AboutPageProps {
  config: SiteConfig;
  staffPublic: StaffPublic[];
  onNavigate: (page: PublicPage) => void;
}

export function AboutPage({ config, staffPublic, onNavigate }: AboutPageProps) {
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

      {/* Leadership Trio */}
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

      {/* Facilities */}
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
              Open Photo Gallery Page →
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
              Open Admissions Page
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
