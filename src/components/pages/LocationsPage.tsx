import { useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Search,
} from 'lucide-react';
import { CAMPUS_IMAGES } from '../../data/defaultData';
import type { Branch } from '../../types/college';

interface LocationsPageProps {
  branches: Branch[];
}

export function LocationsPage({ branches }: LocationsPageProps) {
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
