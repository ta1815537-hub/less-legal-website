import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowUpRight, ShieldCheck } from './icons/XmlIcons';
import { adminStorage, HomepageBannerItem, getDirectCloudImageUrl } from '../utils/adminStorage';
import { useLanguage } from '../context/LanguageContext';
import { PageRoute } from '../types';

interface HomepageBannerCarouselProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

const SLIDE_DURATION_MS = 4800;

export const HomepageBannerCarousel: React.FC<HomepageBannerCarouselProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  const [banners, setBanners] = useState<HomepageBannerItem[]>([]);
  const [[currentIndex, direction], setSlideState] = useState<[number, number]>([0, 1]);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef<boolean>(false);

  useEffect(() => {
    const unsub = adminStorage.listenHomepageBanners((list) => {
      const activeOnly = list.filter((b) => b.isActive !== false);
      setBanners(activeOnly);
      setSlideState(([prevIdx, prevDir]) =>
        activeOnly.length > 0 && prevIdx >= activeOnly.length ? [0, prevDir] : [prevIdx, prevDir]
      );
    });

    return () => unsub();
  }, []);

  const activeCount = banners.length;

  const handleNext = useCallback(() => {
    if (activeCount <= 1) return;
    setSlideState(([prev]) => [(prev + 1) % activeCount, 1]);
  }, [activeCount]);

  const handlePrev = useCallback(() => {
    if (activeCount <= 1) return;
    setSlideState(([prev]) => [(prev - 1 + activeCount) % activeCount, -1]);
  }, [activeCount]);

  const goToSlide = useCallback((idx: number) => {
    setSlideState(([prev]) => [idx, idx >= prev ? 1 : -1]);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    swipeStartRef.current = { x: t.clientX, y: t.clientY };
    didSwipeRef.current = false;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = swipeStartRef.current;
    const t = e.changedTouches[0];
    swipeStartRef.current = null;
    setIsPaused(false);
    if (!start || !t) return;

    const dx = start.x - t.clientX;
    const dy = start.y - t.clientY;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx > 0) handleNext();
      else handlePrev();
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    didSwipeRef.current = false;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;
    const dx = start.x - e.clientX;
    const dy = start.y - e.clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx > 0) handleNext();
      else handlePrev();
    }
  };

  useEffect(() => {
    if (activeCount <= 1 || isPaused) return;

    timerRef.current = setInterval(() => {
      handleNext();
    }, SLIDE_DURATION_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeCount, isPaused, handleNext]);

  if (banners.length === 0) return null;

  const activeBanner = banners[currentIndex] || banners[0];

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '8%' : '-8%',
      opacity: 0,
      scale: 1.04,
    }),
    center: {
      x: '0%',
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? '-6%' : '6%',
      opacity: 0,
      scale: 0.985,
    }),
  };

  const handleBannerClick = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (!activeBanner?.targetUrl) return;
    const target = activeBanner.targetUrl.trim();
    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate(target as PageRoute);
    }
  };

  return (
    <section
      aria-label="Homepage Featured Banners"
      className="relative w-full rounded-2xl sm:rounded-3xl bg-[#070B12] p-1.5 sm:p-2 border border-slate-800/90 shadow-[0_24px_54px_-12px_rgba(15,23,42,0.38),0_10px_28px_-6px_rgba(29,185,110,0.2)] overflow-hidden group select-none"
      style={{ touchAction: 'pan-y' }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* Ambient Emerald & Gold Corner Rim Light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#1DB96E]/20 blur-2xl z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#1DB96E] to-transparent z-30"
      />

      {/* Inner Cinema Viewport */}
      <div
        onClick={handleBannerClick}
        className="relative w-full h-[175px] sm:h-[225px] md:h-[260px] lg:h-[285px] rounded-xl sm:rounded-2xl overflow-hidden bg-slate-950 border border-white/10 cursor-pointer"
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={activeBanner.id || currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 4.8, ease: 'easeOut' },
            }}
            className="absolute inset-0 w-full h-full will-change-transform"
          >
            <img
              src={getDirectCloudImageUrl(activeBanner.imageUrl)}
              alt={activeBanner.title || 'Featured Banner'}
              loading="eager"
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/Web4.png';
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080F]/90 via-[#05080F]/20 to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05080F]/65 via-transparent to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Top Left Spotlight Tag + Top Right Slide Counter */}
        <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/75 backdrop-blur-md border border-emerald-400/35 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 shadow-[0_6px_16px_rgba(0,0,0,0.4)]">
            <ShieldCheck className="w-3 h-3 text-[#1DB96E] shrink-0" />
            <span>{isHindi ? 'विशेष हाइलाइट' : 'FEATURED'}</span>
          </span>

          {activeCount > 1 && (
            <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold text-slate-200 shadow-[0_6px_16px_rgba(0,0,0,0.4)]">
              {String(currentIndex + 1).padStart(2, '0')} / {String(activeCount).padStart(2, '0')}
            </span>
          )}
        </div>

        {/* Bottom Caption Pill (when banner has a title) */}
        {activeBanner.title && (
          <div className="absolute bottom-10 sm:bottom-3.5 left-3 right-3 sm:right-auto sm:max-w-md z-20 pointer-events-none">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 shadow-[0_10px_24px_rgba(0,0,0,0.5)]">
              <span aria-hidden="true" className="w-1 h-4 rounded-full bg-[#1DB96E] shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-white truncate">
                {activeBanner.title}
              </span>
              {activeBanner.targetUrl && (
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              )}
            </div>
          </div>
        )}

        {/* Precision Arrow Controls with Elevated Glass Shadow */}
        {activeCount > 1 && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              aria-label="Previous Banner"
              className="hidden sm:flex absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-xl bg-slate-950/85 hover:bg-[#1DB96E] text-white items-center justify-center backdrop-blur-md border border-white/20 hover:border-[#1DB96E] transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-[0_10px_24px_rgba(0,0,0,0.45)] active:scale-95"
            >
              <ChevronLeft className="w-4.5 h-4.5" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              aria-label="Next Banner"
              className="hidden sm:flex absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-xl bg-slate-950/85 hover:bg-[#1DB96E] text-white items-center justify-center backdrop-blur-md border border-white/20 hover:border-[#1DB96E] transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-[0_10px_24px_rgba(0,0,0,0.45)] active:scale-95"
            >
              <ChevronRight className="w-4.5 h-4.5" />
            </button>
          </>
        )}

        {/* Segmented Progress Bar in Frosted Obsidian Capsule */}
        {activeCount > 1 && (
          <div className="absolute bottom-2.5 left-1/2 sm:left-auto sm:right-3.5 -translate-x-1/2 sm:translate-x-0 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/15 shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
            {banners.map((b, idx) => (
              <button
                key={b.id || idx}
                onClick={(e) => {
                  e.stopPropagation();
                  goToSlide(idx);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                className="relative h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer bg-white/25"
                style={{
                  width: idx === currentIndex ? '26px' : '8px',
                }}
              >
                {idx === currentIndex && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: isPaused ? 0 : SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                    key={`${currentIndex}-${isPaused}`}
                    style={{ transformOrigin: 'left center' }}
                    className="absolute inset-0 bg-gradient-to-r from-[#1DB96E] to-[#4ADE80]"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
