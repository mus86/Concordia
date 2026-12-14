import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Folder,
  FolderOpen,
  Lock,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { CAMPUS_IMAGES, DEFAULT_SECTIONS } from '../data/defaultData';
import { fetchSections } from '../services/collegeService';
import type { PublicPage, Section, UserAccount } from '../types/college';
import { ResilientImage } from './ResilientImage';
import { SectionChatRoom } from './PortalWorkspaceParts';
import { PortalLogin } from './PortalLogin';

interface PublicSectionsViewProps {
  portalUser: UserAccount | null;
  firebaseUser: User | null;
  guestMode: boolean;
  onNavigate: (page: PublicPage) => void;
  onAuthenticated: (account: UserAccount) => void;
  onExploreAsGuest: () => void;
}

const STREAM_SUBJECTS: Record<string, string[]> = {
  'Pre-Medical': [
    'Biology',
    'Physics',
    'Chemistry',
    'English',
    'Urdu',
    'Islamiat / Pak Studies',
  ],
  'Pre-Medical + Pre-Engineering (Merged)': [
    'Physics',
    'Chemistry',
    'Biology / Mathematics',
    'English',
    'Urdu',
    'Islamiat / Pak Studies',
  ],
  'Pre-Engineering': [
    'Mathematics',
    'Physics',
    'Chemistry',
    'English',
    'Urdu',
    'Islamiat / Pak Studies',
  ],
  ICS: [
    'Computer Science',
    'Mathematics',
    'Physics / Statistics',
    'English',
    'Urdu',
    'Islamiat / Pak Studies',
  ],
  'Other (I.Com / F.A)': [
    'Principles of Accounting / Civics',
    'Economics',
    'Business Math / Fine Arts',
    'English',
    'Urdu',
    'Islamiat / Pak Studies',
  ],
};

export function PublicSectionsView({
  portalUser,
  firebaseUser,
  guestMode,
  onNavigate,
  onAuthenticated,
  onExploreAsGuest,
}: PublicSectionsViewProps) {
  const [wingFilter, setWingFilter] = useState<'all' | '1st Year' | '2nd Year'>('all');
  const [year1FolderOpen, setYear1FolderOpen] = useState(true);
  const [year2FolderOpen, setYear2FolderOpen] = useState(true);
  const [liveSections, setLiveSections] = useState<Section[]>([]);
  const [openedSection, setOpenedSection] = useState<Omit<Section, 'createdAt'> | null>(null);

  useEffect(() => {
    if (!portalUser && !firebaseUser) return;
    fetchSections()
      .then((rows) => {
        if (rows.length > 0) setLiveSections(rows);
      })
      .catch(() => {
        // Fallback smoothly to DEFAULT_SECTIONS if unauthorized or offline
      });
  }, [portalUser, firebaseUser]);

  const sectionsToShow: Array<Omit<Section, 'createdAt'>> =
    liveSections.length > 0 ? liveSections : DEFAULT_SECTIONS;

  const year1 = sectionsToShow.filter((s) => s.year === '1st Year');
  const year2 = sectionsToShow.filter((s) => s.year === '2nd Year');

  const openSectionWhatsApp = (sec: Omit<Section, 'createdAt'>) => {
    setOpenedSection(sec);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  // If a section is opened, immediately render the WhatsApp-style class message page (or verification gate)
  if (openedSection) {
    const isStaffOrAdmin =
      portalUser !== null &&
      ['super_admin', 'admin', 'teacher', 'incharge', 'result_editor'].includes(portalUser.role);
    const isSameClassStudent =
      portalUser?.role === 'student' && portalUser.sectionId === openedSection.id;
    const studentOwnSection =
      portalUser?.role === 'student'
        ? sectionsToShow.find((s) => s.id === portalUser.sectionId)
        : undefined;

    if (isStaffOrAdmin || isSameClassStudent) {
      return (
        <div className="bg-concordia-canvas min-h-[82vh] px-3 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionChatRoom
              user={portalUser}
              sections={sectionsToShow as Section[]}
              canBroadcastAll={portalUser.role === 'super_admin' || portalUser.role === 'admin'}
              initialSectionId={openedSection.id}
              onBack={() => {
                setOpenedSection(null);
                window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
              }}
              fullHeight
            />
          </div>
        </div>
      );
    }

    if (portalUser?.role === 'student' && !isSameClassStudent) {
      return (
        <div className="bg-concordia-canvas min-h-[78vh] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-[#D1D7DB] bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[#075E54] px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 font-mono text-sm font-bold">
                  {openedSection.name}
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold">
                    {openedSection.year} · {openedSection.name} WhatsApp Chat
                  </h2>
                  <p className="text-xs text-emerald-100">{openedSection.stream}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenedSection(null)}
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            </div>

            <div className="p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF4EE] text-[#D94E1F]">
                <Lock className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-[#111827]">
                Class-Only Access Restricted
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                Only students enrolled in{' '}
                <strong>
                  {openedSection.year} · {openedSection.name}
                </strong>{' '}
                and College Teachers / Admins can message in this class group. You are verified in{' '}
                <strong>
                  {studentOwnSection
                    ? `${studentOwnSection.year} · ${studentOwnSection.name}`
                    : 'your assigned class'}
                </strong>
                .
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {studentOwnSection && (
                  <button
                    type="button"
                    onClick={() => openSectionWhatsApp(studentOwnSection)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#00A884] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#008069]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Open My Class Chat ({studentOwnSection.name})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpenedSection(null)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-5 py-2.5 text-xs font-semibold text-[#374151] hover:border-[#D94E1F]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  All Classes
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Visitor / unlinked user: show WhatsApp section header + verification portal inline
    return (
      <div className="bg-concordia-canvas min-h-[80vh] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#075E54] px-5 py-4 text-white shadow-md">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 font-mono text-sm font-bold">
                {openedSection.name}
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                  Class WhatsApp Group Entry
                </p>
                <h2 className="font-display text-lg font-bold text-white">
                  {openedSection.year} · {openedSection.name} ({openedSection.stream})
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpenedSection(null)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/25"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Classes
            </button>
          </div>

          <PortalLogin
            firebaseUid={firebaseUser?.uid || null}
            firebaseEmail={firebaseUser?.email || null}
            firebaseDisplayName={firebaseUser?.displayName || null}
            onAuthenticated={(account) => {
              onAuthenticated(account);
              if (account.role === 'student' && account.sectionId) {
                const ownSec = sectionsToShow.find((s) => s.id === account.sectionId);
                if (ownSec) {
                  setOpenedSection(ownSec);
                }
              }
            }}
            onExploreAsGuest={() => {
              setOpenedSection(null);
              onExploreAsGuest();
            }}
          />
        </div>
      </div>
    );
  }

  const renderSectionCard = (sec: Omit<Section, 'createdAt'>) => {
    const isMergedK =
      sec.year === '2nd Year' &&
      (sec.name === 'K1' || sec.name === 'K2' || sec.stream.toLowerCase().includes('merged'));
    const subjects = STREAM_SUBJECTS[sec.stream] || STREAM_SUBJECTS['Other (I.Com / F.A)'];
    const isStaffOrAdmin =
      portalUser !== null &&
      ['super_admin', 'admin', 'teacher', 'incharge', 'result_editor'].includes(portalUser.role);
    const isMyStudentSection =
      portalUser?.role === 'student' && portalUser.sectionId === sec.id;
    const canOpenDirect = isStaffOrAdmin || isMyStudentSection;

    return (
      <article
        key={sec.id}
        className={`flex flex-col justify-between rounded-2xl border p-6 shadow-xs transition-all hover:shadow-md ${
          isMergedK
            ? 'border-[#D94E1F]/40 bg-gradient-to-br from-white via-white to-[#FFF4EE] hover:border-[#D94E1F]'
            : 'border-[#EAE3DA] bg-white hover:border-[#D94E1F]/50'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 min-w-[2.75rem] items-center justify-center rounded-xl bg-[#D94E1F] px-3 font-mono text-sm font-bold text-white shadow-xs">
                {sec.name}
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  {sec.year}
                </p>
                <p className="text-xs font-medium text-[#9A3412]">
                  {sec.room || (sec.year === '1st Year' ? 'Wing I' : 'Wing K')}
                </p>
              </div>
            </div>
            {isMergedK ? (
              <span className="rounded bg-[#FFF4EE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B83B14] border border-[#D94E1F]/25">
                K1 &amp; K2 Merged
              </span>
            ) : (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Separate
              </span>
            )}
          </div>

          <h3 className="mt-4 font-display text-lg font-bold text-[#111827]">
            {sec.stream}
          </h3>

          {sec.inchargeName ? (
            <div className="mt-3 rounded-xl border border-[#D94E1F]/25 bg-[#FFF4EE] px-3.5 py-2.5 text-xs font-semibold text-[#9A3412]">
              Class Incharge: <span className="text-[#111827]">{sec.inchargeName}</span>
            </div>
          ) : null}

          <p className="mt-3 text-xs leading-relaxed text-[#6B7280]">
            <span className="font-semibold text-[#374151]">Core Subjects: </span>
            {subjects.join(' · ')}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#EAE3DA] pt-4 text-xs">
          {canOpenDirect ? (
            <button
              type="button"
              onClick={() => openSectionWhatsApp(sec)}
              className="inline-flex w-full items-center justify-between rounded-lg bg-[#00A884] px-3.5 py-2.5 font-bold text-white shadow-xs transition-colors hover:bg-[#008069]"
            >
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-4 w-4" />
                Open Class Chat
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openSectionWhatsApp(sec)}
              className="inline-flex w-full items-center justify-between rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] px-3.5 py-2.5 font-semibold text-[#374151] transition-colors hover:border-[#008069] hover:text-[#075E54]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#D94E1F]" />
                {portalUser?.role === 'student'
                  ? 'Other Class (Locked)'
                  : guestMode
                  ? 'Sign In for Class Chat'
                  : 'Enter Class Chat'}
              </span>
              <MessageCircle className="h-3.5 w-3.5 text-[#008069]" />
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="bg-concordia-canvas text-[#111827]">
      {/* Upper 65% Crisp White Header */}
      <section className="border-b border-[#EAE3DA] bg-concordia-hero-surface py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-lg border border-[#EAE3DA] bg-white px-3 py-1.5 shadow-2xs">
                <img
                  src={CAMPUS_IMAGES.logo}
                  alt="Concordia College Logo"
                  className="h-6 w-auto object-contain"
                />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D94E1F]">
                Classes &amp; Academic Sections Directory
              </p>
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold text-[#111827] sm:text-5xl">
              College Classes — 1st Year &amp; 2nd Year Folders
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4B5563]">
              Explore every intermediate class organized cleanly into the <strong>1st Year Folder</strong> (I1–I7 separate sections) and the <strong>2nd Year Folder</strong> (K1 &amp; K2 merged under Class Incharge Mr. Imtiaz, plus K3–K7 separate).
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `All Folders (${sectionsToShow.length})` },
                  { id: '1st Year', label: `1st Year Folder (${year1.length})` },
                  { id: '2nd Year', label: `2nd Year Folder (${year2.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setWingFilter(tab.id)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    wingFilter === tab.id
                      ? 'bg-[#D94E1F] text-white shadow-xs'
                      : 'border border-[#EAE3DA] bg-[#FAF9F7] text-[#374151] hover:border-[#D94E1F]/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-[#FAF9F7] shadow-md">
              <ResilientImage
                src={CAMPUS_IMAGES.hero}
                alt="Concordia College Smart Classroom"
                className="h-56 w-full object-cover"
              />
              <div className="grid grid-cols-2 divide-x divide-[#EAE3DA] border-t border-[#EAE3DA] bg-white text-center text-xs">
                <div className="p-3.5">
                  <p className="font-mono text-lg font-bold text-[#D94E1F]">I1 – I7</p>
                  <p className="text-[#6B7280]">1st Year Folder (Separate)</p>
                </div>
                <div className="p-3.5">
                  <p className="font-mono text-lg font-bold text-[#D94E1F]">K1 – K7</p>
                  <p className="text-[#6B7280]">2nd Year Folder (K1/K2 Merged)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Foldered Classes View */}
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
        {/* 1st Year Folder */}
        {(wingFilter === 'all' || wingFilter === '1st Year') && (
          <div className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white/95 shadow-sm">
            <button
              type="button"
              onClick={() => setYear1FolderOpen((prev) => !prev)}
              className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-[#EAE3DA] bg-[#FFFDFB] px-6 py-5 text-left transition-colors hover:bg-[#FFF4EE]/50 active:scale-100"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D94E1F]/30 bg-[#FFF4EE] text-[#D94E1F]">
                  {year1FolderOpen ? <FolderOpen className="h-6 w-6" /> : <Folder className="h-6 w-6" />}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D94E1F]">
                    Folder 01 · Junior Intermediate
                  </p>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-[#111827] sm:text-2xl">
                    1st Year Folder ({year1.length} Sections)
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    I1 Pre-Medical · I2 &amp; I3 Pre-Engineering · I4 &amp; I5 ICS · I6 &amp; I7 Other (All Separate)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="rounded-md border border-[#EAE3DA] bg-[#FAF9F7] px-3 py-1 font-mono text-xs font-bold text-[#374151]">
                  {year1.length} Classes
                </span>
                <ChevronDown
                  className={`h-5 w-5 transition-transform duration-200 ${
                    year1FolderOpen ? 'rotate-0 text-[#D94E1F]' : '-rotate-90 text-[#6B7280]'
                  }`}
                />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {year1FolderOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="p-6">
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {year1.map(renderSectionCard)}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* 2nd Year Folder */}
        {(wingFilter === 'all' || wingFilter === '2nd Year') && (
          <div className="overflow-hidden rounded-2xl border border-[#D94E1F]/35 bg-white/95 shadow-sm">
            <button
              type="button"
              onClick={() => setYear2FolderOpen((prev) => !prev)}
              className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-[#EAE3DA] bg-[#FFF8F4] px-6 py-5 text-left transition-colors hover:bg-[#FFF4EE] active:scale-100"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D94E1F] text-white shadow-xs">
                  {year2FolderOpen ? <FolderOpen className="h-6 w-6" /> : <Folder className="h-6 w-6" />}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D94E1F]">
                    Folder 02 · Senior Intermediate
                  </p>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-[#111827] sm:text-2xl">
                    2nd Year Folder ({year2.length} Sections)
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#9A3412]">
                    K1 &amp; K2 Merged (Class Incharge: Mr. Imtiaz) · K3 Pre-Engineering · K4 &amp; K5 ICS · K6 &amp; K7 Other (Separate)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="rounded-md border border-[#D94E1F]/25 bg-white px-3 py-1 font-mono text-xs font-bold text-[#B83B14]">
                  {year2.length} Classes
                </span>
                <ChevronDown
                  className={`h-5 w-5 transition-transform duration-200 ${
                    year2FolderOpen ? 'rotate-0 text-[#D94E1F]' : '-rotate-90 text-[#6B7280]'
                  }`}
                />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {year2FolderOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="p-6">
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {year2.map(renderSectionCard)}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Lower 35% Burnt Orange Portal Access & Security Band */}
      <section className="bg-concordia-orange-luxury py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-orange-100">
              <ShieldCheck className="h-4 w-4" />
              <span>Strict Section Isolation · Powered by Zelqavi Web Studio</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              Access Your Assigned Section or Open the Admin Dashboard
            </h2>
            <p className="mt-2 text-sm text-orange-50/90">
              Students can only access their assigned section roster, attendance, chat, leaves, and results. Super Admins manage all 1st &amp; 2nd Year sections, teachers, and students from the Admin Dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 px-5 py-3 text-xs font-semibold text-white hover:bg-white/20 whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4" />
              Apply for Admission
            </button>
            <button
              type="button"
              onClick={() => onNavigate('portal')}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-bold text-[#B83B14] shadow-sm hover:bg-orange-50 whitespace-nowrap"
            >
              <Users className="h-4 w-4" />
              {portalUser ? 'Go to Portal / Admin' : 'Portal & Admin Login'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
