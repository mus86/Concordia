import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { CAMPUS_IMAGES } from '../data/defaultData';

interface StartupSplashProps {
  onComplete?: () => void;
}

export function StartupSplash({ onComplete }: StartupSplashProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? 900 : 2800;

    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, duration);

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  const handleSkip = () => {
    setVisible(false);
    onComplete?.();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="concordia-startup-splash"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -28,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-white select-none"
          aria-label="Concordia College powered by Zelqavi Web Studio"
        >
          {/* Upper 65% Luxury Crisp White & Ivory Canvas */}
          <div className="relative flex flex-[65] flex-col items-center justify-center bg-gradient-to-b from-white via-[#FFFDF9] to-[#FAF5EE] px-6 text-center">
            {/* Ambient radial golden-orange glow */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(217, 78, 31, 0.08) 0%, rgba(184, 59, 20, 0.025) 38%, transparent 72%)',
              }}
            />

            {/* Top luxury animated hairline accent */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-0 h-1 origin-center bg-gradient-to-r from-[#FAF9F7] via-[#D94E1F] to-[#FAF9F7]"
            />

            {/* Subtle editorial corner brackets */}
            <div className="pointer-events-none absolute left-6 top-6 hidden h-12 w-12 border-l border-t border-[#D94E1F]/35 sm:block" />
            <div className="pointer-events-none absolute right-6 top-6 hidden h-12 w-12 border-r border-t border-[#D94E1F]/35 sm:block" />

            <button
              type="button"
              onClick={handleSkip}
              className="absolute right-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-md border border-[#EAE3DA] bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#6B7280] shadow-xs backdrop-blur-sm transition-colors hover:border-[#D94E1F]/50 hover:text-[#B83B14]"
            >
              Enter Campus
              <ArrowRight className="h-3 w-3" />
            </button>

            <div className="relative z-10 flex max-w-3xl flex-col items-center">
              {/* Dual Emblem Presentation: Official Concordia Crest + Obsidian Black Scholar Medallion */}
              <motion.div
                initial={{ opacity: 0, scale: 0.88, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-4"
              >
                <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-[#1F2937] bg-[#0B0C10] p-1.5 shadow-[0_16px_40px_-10px_rgba(17,24,39,0.28)] sm:h-20 sm:w-20">
                  <img
                    src={CAMPUS_IMAGES.principal}
                    alt="Black Scholar Academic Crest"
                    className="h-full w-full rounded-xl object-cover"
                  />
                </div>
                <span className="h-10 w-px bg-[#EAE3DA]" aria-hidden="true" />
                <div className="relative rounded-2xl border border-[#EAE3DA] bg-white px-4 py-3 shadow-[0_18px_45px_-14px_rgba(184,59,20,0.18)] sm:px-5 sm:py-3.5">
                  <img
                    src={CAMPUS_IMAGES.logo}
                    alt="Concordia College Crest"
                    className="h-10 w-auto object-contain sm:h-12"
                  />
                </div>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.22 }}
                className="mt-6 text-[11px] font-bold uppercase tracking-[0.34em] text-[#D94E1F] sm:text-xs"
              >
                Sahiwal Flagship · A Project of Beaconhouse
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 14, letterSpacing: '0.16em' }}
                animate={{ opacity: 1, y: 0, letterSpacing: '0.07em' }}
                transition={{ duration: 0.8, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="mt-3 font-display text-3xl font-bold uppercase text-[#111827] sm:text-5xl lg:text-6xl"
              >
                Concordia College
              </motion.h1>

              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
                className="my-4 flex w-56 items-center gap-3 sm:w-72"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D94E1F]" />
                <span className="h-2 w-2 rotate-45 border border-[#D94E1F] bg-[#111827]" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D94E1F]" />
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.68 }}
                className="font-editorial text-lg italic font-semibold text-[#4B5563] sm:text-2xl"
              >
                “Excellence in Education · Building Bright Futures”
              </motion.p>
            </div>
          </div>

          {/* Lower 35% Luxury Concordia Burnt Orange Studio Band */}
          <motion.div
            initial={{ y: 20, opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-[35] flex-col items-center justify-center border-t border-[#9A3412]/30 bg-gradient-to-br from-[#D94E1F] via-[#B83B14] to-[#7C2D12] px-6 text-center text-white"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-200/70 to-transparent" />

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.85 }}
              className="flex flex-col items-center"
            >
              <span className="text-[10px] font-semibold uppercase tracking-[0.38em] text-orange-100/90 sm:text-xs">
                Powered By
              </span>
              <p className="mt-2 font-display text-lg font-bold tracking-[0.18em] text-white sm:text-2xl">
                ZELQAVI WEB STUDIO
              </p>
              <p className="mt-2 text-[11px] font-medium tracking-wide text-orange-100/90 sm:text-xs">
                CEO &amp; Founder: Muhammad Umar · College Director: Shahzad
              </p>
            </motion.div>

            <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/20 sm:w-64">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-orange-200 via-white to-orange-100"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
