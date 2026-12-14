import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CAMPUS_IMAGES } from '../data/defaultData';
import { signInWithGoogle } from '../lib/firebase';
import { submitInquiry } from '../services/collegeService';
import type { Branch, GalleryItem, SiteConfig } from '../types/college';
import { ResilientImage } from './ResilientImage';

// --- Photo Gallery View ---
interface GalleryViewProps {
  items: GalleryItem[];
}

export function GalleryView({ items }: GalleryViewProps) {
  const [albumFilter, setAlbumFilter] = useState<string>('All');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  const albums = useMemo(() => {
    const base = new Set<string>(['All', 'Campus', 'Classrooms & Labs', 'Teachers & Staff', 'Annual Functions', 'Sports Events', 'Student Achievements']);
    items.forEach((item) => base.add(item.album));
    return Array.from(base);
  }, [items]);

  const filtered = items.filter((item) =>
    albumFilter === 'All' ? true : item.album === albumFilter,
  );

  return (
    <div className="bg-concordia-canvas text-[#111827]">
      {/* Upper Crisp White Header */}
      <section className="border-b border-[#EAE3DA] bg-concordia-hero-surface py-14">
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
              Campus Visual Archive · Powered by Zelqavi Web Studio
            </p>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#111827] sm:text-5xl">
            Photo Gallery &amp; Event Albums
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
            Explore authentic Concordia Colleges classrooms, chemistry laboratories, libraries, annual stage functions, inter-campus sports, and board achievers.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {albums.map((album) => (
              <button
                key={album}
                type="button"
                onClick={() => setAlbumFilter(album)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  albumFilter === album
                    ? 'border-[#D94E1F] bg-[#D94E1F] text-white'
                    : 'border-[#EAE3DA] bg-[#FAF9F7] text-[#374151] hover:border-[#D94E1F]/50 hover:text-[#D94E1F]'
                }`}
              >
                {album}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE3DA] bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-[#111827]">No photographs in this album yet</p>
            <p className="mt-2 text-sm text-[#6B7280]">
              Select another category above or upload new album photos from the Super Admin Gallery Manager.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItem(item)}
                className="group overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white text-left transition-all hover:border-[#D94E1F]/60 hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FAF9F7]">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                    <span className="font-semibold text-[#D94E1F]">{item.album}</span>
                    {item.eventDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{item.eventDate}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#111827]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                    {item.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close lightbox"
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-[#111827] shadow-sm hover:text-[#D94E1F]"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="max-h-[68vh] overflow-hidden bg-[#111827]">
                <ResilientImage
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  className="mx-auto max-h-[68vh] w-full object-contain"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                  <span className="font-semibold text-[#D94E1F]">{selectedItem.album}</span>
                  {selectedItem.eventDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{selectedItem.eventDate}</span>
                    </>
                  )}
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-[#111827]">{selectedItem.title}</h3>
                <p className="mt-2 text-sm text-[#4B5563]">{selectedItem.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Branch Locations View (Concordia Sahiwal + Punjab Branches) ---
interface LocationsViewProps {
  branches: Branch[];
}

export function LocationsView({ branches }: LocationsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [selectedBranchId, setSelectedBranchId] = useState<string>(branches[0]?.id || '');
  const [showLiveGoogleEmbed, setShowLiveGoogleEmbed] = useState(false);

  const regions = useMemo(() => {
    const r = new Set<string>(['All']);
    branches.forEach((b) => {
      if (b.region) r.add(b.region);
    });
    return Array.from(r);
  }, [branches]);

  const filteredBranches = useMemo(() => {
    return branches.filter((b) => {
      const matchesRegion = regionFilter === 'All' || b.region === regionFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q);
      return matchesRegion && matchesSearch;
    });
  }, [branches, regionFilter, searchQuery]);

  const activeBranch =
    branches.find((b) => b.id === selectedBranchId) ||
    filteredBranches[0] ||
    branches[0];

  const mapsSearchUrl = activeBranch
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${activeBranch.name}, ${activeBranch.address}`,
      )}`
    : 'https://www.google.com/maps';

  const mapsEmbedUrl = activeBranch
    ? `https://maps.google.com/maps?q=${encodeURIComponent(
        `${activeBranch.name}, ${activeBranch.address}`,
      )}&t=&z=14&ie=UTF8&iwloc=&output=embed`
    : '';

  return (
    <div className="bg-concordia-canvas text-[#111827]">
      <section className="border-b border-[#EAE3DA] bg-concordia-hero-surface py-14">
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
              Campus Directory &amp; Locator · Powered by Zelqavi Web Studio
            </p>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#111827] sm:text-5xl">
            Concordia College Branches Across Punjab
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
            Locate our Flagship Sahiwal Campus and regional Concordia College branches across Lahore, Multan, Faisalabad, Rawalpindi, Gujranwala, and Bahawalpur.
          </p>

          {/* Search & Region Filter */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by city, road, or campus name..."
                className="w-full rounded-lg border border-[#D1D5DB] bg-white py-2.5 pl-10 pr-4 text-sm text-[#111827] placeholder-[#9CA3AF] focus:border-[#D94E1F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {regions.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setRegionFilter(region)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    regionFilter === region
                      ? 'border-[#D94E1F] bg-[#D94E1F] text-white'
                      : 'border-[#EAE3DA] bg-[#FAF9F7] text-[#374151] hover:border-[#D94E1F]/50'
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Branch List */}
          <div className="space-y-3 lg:col-span-5">
            <p className="text-xs font-semibold text-[#6B7280]">
              Showing {filteredBranches.length} verified campus location{filteredBranches.length === 1 ? '' : 's'}
            </p>
            <div className="max-h-[600px] space-y-3 overflow-y-auto pr-1">
              {filteredBranches.map((branch) => {
                const selected = activeBranch?.id === branch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setSelectedBranchId(branch.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-[#D94E1F] bg-[#FFF4EE] shadow-sm'
                        : 'border-[#EAE3DA] bg-white hover:border-[#D94E1F]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#D94E1F]">
                        {branch.city} {branch.isMain ? '· Flagship Campus' : ''}
                      </span>
                      <span className="text-[#6B7280]">{branch.region}</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-[#111827]">
                      {branch.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B5563]">{branch.address}</p>
                    <p className="mt-2 font-mono text-xs tabular-nums text-[#6B7280]">
                      Tel: {branch.phone}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive Punjab Map + Selected Branch Inspector */}
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE3DA] px-5 py-3.5">
                <div>
                  <p className="text-xs font-bold text-[#111827]">
                    Interactive Campus Locator
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    Select any pin to inspect campus coordinates and directions
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLiveGoogleEmbed(false)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                      !showLiveGoogleEmbed
                        ? 'bg-[#D94E1F] text-white'
                        : 'border border-[#EAE3DA] text-[#374151]'
                    }`}
                  >
                    Punjab Network Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLiveGoogleEmbed(true)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                      showLiveGoogleEmbed
                        ? 'bg-[#D94E1F] text-white'
                        : 'border border-[#EAE3DA] text-[#374151]'
                    }`}
                  >
                    Street Map View
                  </button>
                </div>
              </div>

              {showLiveGoogleEmbed && activeBranch ? (
                <div className="h-[360px] w-full bg-[#FAF9F7]">
                  <iframe
                    title={`Map for ${activeBranch.name}`}
                    src={mapsEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : (
                <div className="relative h-[360px] w-full overflow-hidden bg-gradient-to-br from-[#FFFDFB] via-[#FFF6F0] to-[#FDEEE4] p-4">
                  {/* Architectural SVG Grid & River Lines of Punjab */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
                    aria-hidden="true"
                  >
                    <defs>
                      <pattern id="campusGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                        <path
                          d="M 10 0 L 0 0 0 10"
                          fill="none"
                          stroke="#D94E1F"
                          strokeOpacity="0.16"
                          strokeWidth="0.25"
                        />
                      </pattern>
                    </defs>
                    <rect width="100" height="100" fill="url(#campusGrid)" />
                    <path
                      d="M 53 16 Q 60 28 74 36 T 55 57 T 35 66 T 39 80"
                      fill="none"
                      stroke="#D94E1F"
                      strokeOpacity="0.45"
                      strokeDasharray="1.4 1.4"
                      strokeWidth="0.6"
                    />
                    <path
                      d="M 54 41 L 55 57 L 70 42"
                      fill="none"
                      stroke="#9A3412"
                      strokeOpacity="0.3"
                      strokeWidth="0.4"
                    />
                  </svg>

                  {/* Interactive Branch Pins */}
                  {branches.map((branch) => {
                    const x = branch.mapX ?? 55;
                    const y = branch.mapY ?? 55;
                    const isSelected = activeBranch?.id === branch.id;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => setSelectedBranchId(branch.id)}
                        style={{ left: `${x}%`, top: `${y}%` }}
                        className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                      >
                        <span
                          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-transform ${
                            isSelected
                              ? 'scale-110 border-[#9A3412] bg-[#D94E1F] text-white shadow-lg'
                              : 'border-[#D94E1F]/35 bg-white text-[#111827] shadow-xs hover:border-[#D94E1F]'
                          }`}
                        >
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="whitespace-nowrap">{branch.city}</span>
                        </span>
                      </button>
                    );
                  })}

                  <div className="pointer-events-none absolute bottom-3 left-4 text-[11px] font-medium text-[#7C2D12]">
                    Punjab Institutional Corridor · Click any city marker to inspect branch details
                  </div>
                </div>
              )}
            </div>

            {/* Active Branch Detail Panel — Lower Burnt Orange Accent */}
            {activeBranch && (
              <div className="rounded-2xl bg-concordia-orange-luxury p-6 text-white shadow-md">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-orange-100">
                      <span>{activeBranch.region || 'Punjab'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeBranch.isMain ? 'Flagship Campus' : 'Regional Branch'}</span>
                    </div>
                    <h2 className="mt-1 font-display text-2xl font-bold text-white">
                      {activeBranch.name}
                    </h2>
                  </div>

                  <a
                    href={mapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#B83B14] hover:bg-orange-50 whitespace-nowrap shrink-0"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Directions on Google Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="mt-6 grid gap-4 border-t border-white/20 pt-5 text-sm sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                    <div>
                      <p className="text-xs text-orange-100">Campus Address</p>
                      <p className="font-medium text-white">{activeBranch.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                    <div>
                      <p className="text-xs text-orange-100">Campus Telephone</p>
                      <p className="font-mono tabular-nums font-bold text-white">{activeBranch.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                    <div>
                      <p className="text-xs text-orange-100">Visiting Hours</p>
                      <p className="text-white">
                        {activeBranch.timings || 'Mon–Sat · 08:00 AM – 03:30 PM'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                    <div>
                      <p className="text-xs text-orange-100">GPS Coordinates &amp; Programs</p>
                      <p className="font-mono text-xs tabular-nums text-orange-50">
                        {activeBranch.lat.toFixed(4)}° N, {activeBranch.lng.toFixed(4)}° E
                      </p>
                      <p className="mt-1 text-xs font-semibold text-white">
                        {activeBranch.programs || 'F.Sc · ICS · I.Com · F.A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// --- Admissions & Contact View ---
interface AdmissionsContactViewProps {
  config: SiteConfig;
  branches: Branch[];
  firebaseUser: User | null;
}

export function AdmissionsContactView({ config, branches, firebaseUser }: AdmissionsContactViewProps) {
  const [formTab, setFormTab] = useState<'admission_application' | 'contact'>('admission_application');
  const [applicantName, setApplicantName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(firebaseUser?.email || '');
  const [year, setYear] = useState('1st Year');
  const [program, setProgram] = useState('F.Sc Pre-Medical');
  const [matricMarks, setMatricMarks] = useState('');
  const [branch, setBranch] = useState(branches[0]?.name || 'Concordia College Sahiwal (Flagship Campus)');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseUser?.email && !email) {
      setEmail(firebaseUser.email);
    }
  }, [firebaseUser, email]);

  const handleOneTimeGoogleSignIn = async () => {
    setErrorMsg(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!firebaseUser) {
      setErrorMsg('Please sign in once with Google first before submitting your application or inquiry.');
      return;
    }
    if (applicantName.trim().length < 2 || phone.trim().length < 6) {
      setErrorMsg('Please enter your full name and a valid contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const refId = await submitInquiry({
        type: formTab,
        applicantName,
        guardianName,
        phone,
        email: email || firebaseUser.email || '',
        program: formTab === 'admission_application' ? program : 'General Inquiry',
        year: formTab === 'admission_application' ? year : '',
        matricMarks,
        branch,
        message,
      });
      setSubmittedRef(refId);
      setApplicantName('');
      setGuardianName('');
      setPhone('');
      setEmail('');
      setMatricMarks('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${config.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Assalam-o-Alaikum, I would like admission information for Concordia College Sahiwal.',
  )}`;

  return (
    <div className="bg-concordia-canvas text-[#111827]">
      <section className="border-b border-[#EAE3DA] bg-concordia-hero-surface py-14">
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
              Admissions &amp; Inquiries · Powered by Zelqavi Web Studio
            </p>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#111827] sm:text-5xl">
            Apply to Concordia College Sahiwal
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
            {config.admissionStatus}. Complete the online student application or send a direct inquiry to our Sahiwal admissions office.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Crisp White Application Form */}
          <div className="rounded-2xl border border-[#EAE3DA] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <div className="inline-flex rounded-lg border border-[#EAE3DA] bg-[#FAF9F7] p-1">
              <button
                type="button"
                onClick={() => {
                  setFormTab('admission_application');
                  setSubmittedRef(null);
                }}
                className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  formTab === 'admission_application'
                    ? 'bg-[#D94E1F] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                Student Admission Form
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormTab('contact');
                  setSubmittedRef(null);
                }}
                className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  formTab === 'contact'
                    ? 'bg-[#D94E1F] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                Contact &amp; Inquiry Form
              </button>
            </div>

            {submittedRef && (
              <div className="mt-6 flex items-start gap-3 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold">Submission Received Successfully</p>
                  <p className="mt-1 text-xs text-emerald-800">
                    Reference ID: <span className="font-mono font-bold">{submittedRef}</span>. Our Sahiwal Admissions Counselor will contact you shortly.
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="mt-6 rounded-lg border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            {!firebaseUser ? (
              <div className="mt-6 rounded-xl border border-[#D94E1F]/30 bg-[#FFF4EE] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B83B14]">
                  One-Time Login Required to Apply
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#7C2D12]">
                  Please sign in once with Google before sending an admission application or inquiry. After signing in once, you can browse the entire website and submit admissions freely (private classrooms and website edits remain locked unless you sign in with a Student ID or Staff/Admin ID).
                </p>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleOneTimeGoogleSignIn}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#D94E1F] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B83B14] disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {authBusy ? 'Signing In...' : 'Sign In Once with Google to Continue'}
                </button>
              </div>
            ) : (
              <div className="mt-6 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
                <span>
                  Signed in once as <span className="font-semibold">{firebaseUser.displayName || firebaseUser.email}</span> — ready to apply.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {formTab === 'admission_application' ? 'Student Full Name *' : 'Your Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="e.g., Muhammad Hamza"
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>

                {formTab === 'admission_application' ? (
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">
                      Father / Guardian Name
                    </label>
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="e.g., Tariq Javed"
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {formTab === 'admission_application' ? 'Preferred Branch' : 'Campus Branch'}
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formTab === 'admission_application' && (
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                  />
                </div>
              )}

              {formTab === 'admission_application' && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">Class / Year</label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">Academic Stream</label>
                    <select
                      value={program}
                      onChange={(e) => setProgram(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    >
                      <option value="F.Sc Pre-Medical">F.Sc Pre-Medical</option>
                      <option value="F.Sc Pre-Engineering">F.Sc Pre-Engineering</option>
                      <option value="ICS (Computer Science)">ICS (Computer Science)</option>
                      <option value="I.Com">I.Com</option>
                      <option value="F.A Humanities">F.A Humanities</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">
                      Matric Marks / %
                    </label>
                    <input
                      type="text"
                      value={matricMarks}
                      onChange={(e) => setMatricMarks(e.target.value)}
                      placeholder="e.g., 1045 / 1200"
                      className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  {formTab === 'admission_application'
                    ? 'Previous School & Additional Notes'
                    : 'Your Message / Question'}
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question, previous school details, or scholarship inquiry..."
                  className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D94E1F] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !firebaseUser}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D94E1F] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B83B14] disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Send className="h-4 w-4" />
                {!firebaseUser
                  ? 'Sign In Above to Submit'
                  : submitting
                  ? 'Submitting...'
                  : formTab === 'admission_application'
                  ? 'Submit Admission Application'
                  : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Right: Burnt Orange Signature Contact & Merit Tiers */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl bg-gradient-to-br from-[#D94E1F] via-[#B83B14] to-[#8C2D0E] p-6 text-white shadow-md">
              <p className="text-xs font-semibold uppercase tracking-widest text-orange-100">
                Sahiwal Admissions Desk
              </p>
              <h2 className="mt-2 font-display text-xl font-bold text-white">
                Direct Campus Contact
              </h2>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                  <div>
                    <p className="text-xs text-orange-100">Address</p>
                    <p className="font-medium text-white">{config.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                  <div>
                    <p className="text-xs text-orange-100">Phone</p>
                    <p className="font-mono font-bold tabular-nums text-white">{config.contactPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-orange-100" />
                  <div>
                    <p className="text-xs text-orange-100">Email</p>
                    <p className="text-white">{config.contactEmail}</p>
                  </div>
                </div>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-bold text-[#B83B14] shadow-sm transition-colors hover:bg-orange-50"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp Admissions
              </a>
            </div>

            <div className="rounded-2xl border border-[#EAE3DA] bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D94E1F]">
                Merit Scholarships
              </p>
              <h3 className="mt-2 font-display text-lg font-bold text-[#111827]">
                2026 Fee Waiver Tiers
              </h3>
              <dl className="mt-4 divide-y divide-[#EAE3DA] text-xs">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4B5563]">90% &amp; Above (Matriculation)</dt>
                  <dd className="font-mono font-bold text-[#D94E1F]">100% Tuition Waiver</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4B5563]">85% – 89.9%</dt>
                  <dd className="font-mono font-bold text-[#B83B14]">50% Tuition Waiver</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4B5563]">80% – 84.9%</dt>
                  <dd className="font-mono font-bold text-[#9A3412]">25% Tuition Waiver</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#4B5563]">Kinship / Alumni Sibling</dt>
                  <dd className="font-mono font-bold text-[#374151]">15% Fee Concession</dd>
                </div>
              </dl>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAE3DA] bg-white">
              <div className="border-b border-[#EAE3DA] px-4 py-2.5 text-xs font-semibold text-[#111827]">
                Sahiwal Campus Map (76 Pakpattan Road)
              </div>
              <iframe
                title="Concordia College Sahiwal Google Map"
                src="https://maps.google.com/maps?q=Concordia+College+Sahiwal+76+Pakpattan+Road&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="h-52 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
