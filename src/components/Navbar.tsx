import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, Menu, X } from 'lucide-react';
import { CAMPUS_IMAGES } from '../data/defaultData';
import type { PublicPage, UserAccount } from '../types/college';

interface NavbarProps {
  activePage: PublicPage;
  onNavigate: (page: PublicPage) => void;
  portalUser: UserAccount | null;
  guestMode: boolean;
  onEnterGuest: () => void;
}

const NAV_ITEMS: Array<{ id: PublicPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'sections', label: 'Classes' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'locations', label: 'Locations' },
  { id: 'admissions', label: 'Admissions' },
];

export function Navbar({
  activePage,
  onNavigate,
  portalUser,
  guestMode,
  onEnterGuest,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PublicPage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#EAE3DA] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Official Concordia Emblem & Sahiwal Flagship Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E1F]"
        >
          <img
            src={CAMPUS_IMAGES.logo}
            alt="Concordia Colleges"
            className="h-9 w-auto object-contain sm:h-10"
          />
          <span className="hidden h-6 w-px bg-[#EAE3DA] sm:inline-block" aria-hidden="true" />
          <span className="hidden font-display text-sm font-bold tracking-wide text-[#111827] whitespace-nowrap sm:inline-block">
            Sahiwal Campus
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E1F] ${
                  active
                    ? 'text-[#D94E1F]'
                    : 'text-[#374151] hover:text-[#111827]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 -bottom-1 h-[2px] bg-[#D94E1F]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Guest Preview + Primary Portal CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!portalUser && (
            <button
              type="button"
              onClick={() => {
                onEnterGuest();
                handleSelect('portal');
              }}
              className={`hidden lg:inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                guestMode && activePage === 'portal'
                  ? 'border-[#D94E1F] bg-[#FFF4EE] text-[#B83B14]'
                  : 'border-[#EAE3DA] bg-white text-[#374151] hover:border-[#D94E1F]/50 hover:text-[#D94E1F]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {guestMode ? 'Guest Preview' : 'Explore as Guest'}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSelect('portal')}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#D94E1F] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-sm transition-colors hover:bg-[#B83B14] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E1F]"
          >
            {portalUser
              ? portalUser.role === 'super_admin' || portalUser.role === 'admin'
                ? 'Admin Dashboard'
                : 'Open Portal'
              : 'Admin / Portal'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#EAE3DA] text-[#111827] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#EAE3DA] bg-white md:hidden"
          >
            <div className="flex flex-col gap-2 px-4 py-4">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full rounded-md px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                    activePage === item.id
                      ? 'bg-[#FFF4EE] text-[#D94E1F]'
                      : 'text-[#374151] hover:bg-[#FAF9F7]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {!portalUser && (
                <button
                  type="button"
                  onClick={() => {
                    onEnterGuest();
                    handleSelect('portal');
                  }}
                  className="w-full rounded-md border border-[#EAE3DA] px-4 py-2.5 text-center text-sm font-semibold text-[#374151]"
                >
                  Explore as Guest
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSelect('portal')}
                className="mt-1 w-full rounded-md bg-[#D94E1F] px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                {portalUser
                  ? portalUser.role === 'super_admin' || portalUser.role === 'admin'
                    ? 'Admin Dashboard'
                    : 'Open Portal'
                  : 'Admin / Portal'}
              </button>
              <p className="pt-2 text-center text-[11px] font-semibold tracking-wider text-[#6B7280]">
                Powered by <span className="text-[#D94E1F]">Zelqavi Web Studio</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
