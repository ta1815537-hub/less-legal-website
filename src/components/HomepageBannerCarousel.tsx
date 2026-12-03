import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { adminStorage, HomepageBannerItem, getDirectCloudImageUrl } from '../utils/adminStorage';
import { PageRoute } from '../types';
import { ChevronLeft, ChevronRight, ArrowRight, Pause, Play } from './icons/XmlIcons';

interface HomepageBannerCarouselProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

const SLIDE_DURATION_MS = 3800;

export const HomepageBannerCarousel: React.FC<HomepageBannerCarouselProps> = ({ onNavigate }) => {
  const [banners, setBanners] = useState<HomepageBannerItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState<boolean>(false);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef<boolean>(false);

  useEffect(() => {
    const unsub = adminStorage.listenHomepageBanners((list) => {
      const activeOnly = list.filter((b) => b.isActive !== false);
      setBanners(activeOnly);
      setCurrentIndex((prev) => (activeOnly.length > 0 && prev >= activeOnly.length ? 0 : prev));
    });

    return () => unsub();
  }, []);

  const activeCount = banners.length;
  const isPaused = isHovered || isManuallyPaused;

  const goToIndex = useCallback(
    (targetIdx: number) => {
      if (activeCount <= 1 || targetIdx === currentIndex) return;
      setDirection(targetIdx > currentIndex ? 1 : -1);
      setCurrentIndex(targetIdx);
    },
    [activeCount, currentIndex]
  );

  const handleNext = useCallback(() => {
    if (activeCount <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % activeCount);
  }, [activeCount]);

  const handlePrev = useCallback(() => {
    if (activeCount <= 1) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + activeCount) % activeCount);
  }, [activeCount]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    swipeStartRef.current = { x: t.clientX, y: t.clientY };
    didSwipeRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = swipeStartRef.current;
    const t = e.changedTouches[0];
    swipeStartRef.current = null;
    if (!start || !t) return;

    const dx = start.x - t.clientX;
    const dy = start.y - t.clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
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
    const timer = setInterval(handleNext, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [activeCount, isPaused, handleNext]);

  if (banners.length === 0) return null;

  const handleBannerClick = (banner: HomepageBannerItem) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (!banner?.targetUrl) return;
    const target = banner.targetUrl.trim();
    if (target.startsWith('http://') || target.startsWith('https://')) {
      window.open(target, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate(target as PageRoute);
    }
  };

  const currentBanner = banners[currentIndex] || banners[0];
  const hasOverlayContent = Boolean(
    currentBanner?.title || currentBanner?.subtitle || currentBanner?.badgeText || currentBanner?.targetUrl
  );

  return (
    <section
      aria-label="Homepage Featured Showcase"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full rounded-[24px] sm:rounded-[30px] bg-white border border-slate-200/85 p-1.5 sm:p-2 shadow-[0_24px_60px_-18px_rgba(15,23,42,0.14),0_8px_24px_-8px_rgba(29,185,110,0.13)] overflow-hidden select-none group"
      style={{ touchAction: 'pan-y' }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* Subtle Architectural Mint Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#1DB96E]/10 blur-3xl"
      />

      {/* Nested Cinema Viewport (Exact Radius Math: 24-6=18 / 30-8=22) */}
      <div className="relative w-full h-[225px] sm:h-[300px] md:h-[350px] lg:h-[390px] rounded-[18px] sm:rounded-[22px] overflow-hidden bg-slate-950">
        {/* Stacked Pre-Mounted Images with Smooth Crossfade + Parallax Scale Settle */}
        {banners.map((banner, idx) => {
          const isActive = idx === currentIndex;
          return (
            <motion.div
              key={banner.id || idx}
              initial={false}
              animate={{
                opacity: isActive ? 1 : 0,
                scale: isActive ? 1 : 1.055,
                x: isActive ? 0 : direction * -24,
              }}
              transition={{
                opacity: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                scale: { duration: isActive ? 4.2 : 0.65, ease: [0.16, 1, 0.3, 1] },
                x: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
              }}
              onClick={() => isActive && handleBannerClick(banner)}
              style={{
                pointerEvents: isActive ? 'auto' : 'none',
                zIndex: isActive ? 2 : 1,
              }}
              className={`absolute inset-0 w-full h-full will-change-transform ${
                banner.targetUrl ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              <img
                src={getDirectCloudImageUrl(banner.imageUrl)}
                alt={banner.title || `Featured Banner ${idx + 1}`}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover object-center block transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/Web4.png';
                }}
              />
            </motion.div>
          );
        })}

        {/* Measured Diagonal Contrast Scrim for Crisp WCAG AA Readability */}
        {hasOverlayContent && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-tr from-slate-950/90 via-slate-950/45 to-slate-950/10"
          />
        )}

        {/* Top-Left Editorial Kicker + Top-Right Glass Control Dock */}
        <div className="absolute inset-x-0 top-0 p-3.5 sm:p-5 flex items-center justify-between gap-3 z-20 pointer-events-none">
          <div className="min-w-0">
            {currentBanner?.badgeText && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`kicker-${currentIndex}`}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex items-center gap-2 text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#6EE7B7] drop-shadow-xs"
                >
                  <span className="font-mono tabular-nums text-white/75">
                    {String(currentIndex + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="text-white/40">
                    /
                  </span>
                  <span className="truncate max-w-[200px] sm:max-w-xs">{currentBanner.badgeText}</span>
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {activeCount > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-xl bg-slate-950/55 backdrop-blur-md border border-white/15 shadow-lg shrink-0"
            >
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="w-8 h-8 rounded-lg hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsManuallyPaused((p) => !p)}
                aria-label={isManuallyPaused ? 'Play slideshow' : 'Pause slideshow'}
                className="w-8 h-8 rounded-lg hover:bg-white/15 text-emerald-300 flex items-center justify-center cursor-pointer transition-colors"
              >
                {isManuallyPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              <span className="px-1.5 text-[11px] font-mono font-bold text-white/90 tabular-nums whitespace-nowrap">
                {String(currentIndex + 1).padStart(2, '0')}/{String(activeCount).padStart(2, '0')}
              </span>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="w-8 h-8 rounded-lg hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom Architectural Copy & Primary CTA */}
        {(currentBanner?.title || currentBanner?.subtitle || currentBanner?.targetUrl) && (
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 md:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-5 z-10 pointer-events-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={`copy-${currentIndex}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="min-w-0 max-w-2xl space-y-1 sm:space-y-1.5"
              >
                {currentBanner?.title && (
                  <h3 className="font-display text-lg sm:text-2xl md:text-[1.75rem] font-extrabold text-white tracking-tight leading-snug [text-wrap:balance] line-clamp-2 drop-shadow-xs">
                    {currentBanner.title}
                  </h3>
                )}
                {currentBanner?.subtitle && (
                  <p className="text-xs sm:text-sm text-slate-200/95 line-clamp-1 sm:line-clamp-2 font-normal leading-relaxed">
                    {currentBanner.subtitle}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {currentBanner?.targetUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleBannerClick(currentBanner);
                }}
                className="pointer-events-auto self-start sm:self-end inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm shadow-lg whitespace-nowrap shrink-0 cursor-pointer group/cta"
              >
                <span>{currentBanner.buttonText || 'Explore Now'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
              </button>
            )}
          </div>
        )}

        {/* Hairline Live Timer Rail Embedded Flush at Bottom Edge */}
        {activeCount > 1 && (
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15 z-20">
            <motion.div
              key={`progress-${currentIndex}-${isPaused ? 'paused' : 'live'}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: isPaused ? 0.35 : 1 }}
              transition={{
                duration: isPaused ? 0.25 : SLIDE_DURATION_MS / 1000,
                ease: 'linear',
              }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-[#34D399] via-[#1DB96E] to-[#38BDF8]"
            />
          </div>
        )}
      </div>

      {/* Interactive Single-Line Segmented Slide Rail */}
      {activeCount > 1 && (
        <div className="px-1.5 sm:px-2.5 pt-2 pb-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {banners.map((b, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={b.id || idx}
                type="button"
                onClick={() => goToIndex(idx)}
                className={`relative flex-1 min-w-[130px] sm:min-w-0 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#065F46]' : 'text-[#64748B] hover:text-[#111827] hover:bg-slate-50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="homepageBannerActiveTab"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#ECFDF5] border border-[#1DB96E]/35"
                  />
                )}
                <div className="relative z-10 flex items-center gap-2 min-w-0">
                  <span
                    className={`font-mono text-[10px] font-bold tabular-nums shrink-0 ${
                      isActive ? 'text-[#16A34A]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-semibold truncate">
                    {b.title || b.badgeText || `Slide ${idx + 1}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
