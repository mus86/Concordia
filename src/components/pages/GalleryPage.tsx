import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { CAMPUS_IMAGES } from '../../data/defaultData';
import type { GalleryItem } from '../../types/college';
import { ResilientImage } from '../ResilientImage';

interface GalleryPageProps {
  items: GalleryItem[];
}

export function GalleryPage({ items }: GalleryPageProps) {
  const [albumFilter, setAlbumFilter] = useState<string>('All');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  const albums = useMemo(() => {
    const base = new Set<string>([
      'All',
      'Campus',
      'Classrooms & Labs',
      'Teachers & Staff',
      'Annual Functions',
      'Sports Events',
      'Student Achievements',
    ]);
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
