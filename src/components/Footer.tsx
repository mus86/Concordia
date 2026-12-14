import { Facebook, Globe, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { CAMPUS_IMAGES } from '../data/defaultData';
import type { PublicPage, SiteConfig } from '../types/college';

interface FooterProps {
  config: SiteConfig;
  onNavigate: (page: PublicPage) => void;
}

export function Footer({ config, onNavigate }: FooterProps) {
  const handleNav = (page: PublicPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  return (
    <footer className="no-print border-t border-[#B83B14] bg-concordia-orange-luxury text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="inline-flex items-center gap-3 rounded-lg bg-white px-3.5 py-2 shadow-sm">
              <img
                src={CAMPUS_IMAGES.logo}
                alt="Concordia Colleges"
                className="h-8 w-auto object-contain"
              />
              <span className="h-5 w-px bg-[#EAE3DA]" aria-hidden="true" />
              <span className="font-display text-xs font-bold tracking-wider text-[#111827]">
                Sahiwal Flagship
              </span>
            </div>

            <p className="mt-4 font-editorial text-lg italic text-[#FFEAD5]">
              {config.tagline}
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">
              Flagship intermediate institution delivering F.Sc Pre-Medical, F.Sc Pre-Engineering, ICS, I.Com, and Humanities with modern laboratories and a unified digital academic portal.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://concordia.edu.pk"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Concordia Official Website"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#B83B14]"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#B83B14]"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#B83B14]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/25 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#B83B14]"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#FFEAD5]">
              Explore Campus
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/90">
              <li>
                <button type="button" onClick={() => handleNav('home')} className="hover:text-white hover:underline">
                  Home Showcase
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('about')} className="hover:text-white hover:underline">
                  About &amp; Faculty
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('sections')} className="hover:text-white hover:underline">
                  Classes (1st &amp; 2nd Year Folders)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('gallery')} className="hover:text-white hover:underline">
                  Campus Photo Gallery
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('locations')} className="hover:text-white hover:underline">
                  Punjab Branch Locations
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('admissions')} className="hover:text-white hover:underline">
                  Admissions &amp; Contact
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav('portal')} className="hover:text-white hover:underline">
                  Admin Dashboard &amp; Portal
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#FFEAD5]">
              Sahiwal Flagship
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFEAD5]" />
                <span>{config.address}</span>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Phone className="h-4 w-4 shrink-0 text-[#FFEAD5]" />
                <span>{config.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#FFEAD5]" />
                <span className="truncate">{config.contactEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/20 pt-6 text-xs text-white/85 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {config.collegeName}. All rights reserved.
          </p>
          <p className="font-semibold text-white">
            Powered by{' '}
            <a
              href="https://mus86.github.io/ZELQAVI/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#FFEAD5]/70 underline-offset-2 hover:text-[#FFEAD5]"
            >
              Zelqavi Web Studio
            </a>{' '}
            · CEO &amp; Founder: Muhammad Umar · College Director: {config.directorName || 'Shahzad'}
          </p>
        </div>
      </div>
    </footer>
  );
}
