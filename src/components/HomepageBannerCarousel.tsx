import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { adminStorage, HomepageBannerItem, getDirectCloudImageUrl } from '../utils/adminStorage';
import { PageRoute } from '../types';

interface HomepageBannerCarouselProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

const SLIDE_DURATION_MS = 3000;

export const HomepageBannerCarousel: React.FC<HomepageBannerCarouselProps> = ({ onNavigate }) => {
  const [banners, setBanners] = useState<HomepageBannerItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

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

  const handleNext = useCallback(() => {
    if (activeCount <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeCount);
  }, [activeCount]);

  const handlePrev = useCallback(() => {
    if (activeCount <= 1) return;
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

  // Continuous 3-second interval — unaffected by scroll or hover
  useEffect(() => {
    if (activeCount <= 1) return;
    const timer = setInterval(handleNext, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [activeCount, handleNext]);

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

  return (
    <section
      aria-label="Homepage Featured Banners"
      className="relative w-full rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_18px_46px_-14px_rgba(15,23,42,0.12),0_6px_20px_-8px_rgba(29,185,110,0.12)] overflow-hidden select-none"
      style={{ touchAction: 'pan-y' }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* Persistent Pre-Mounted Horizontal Track (Zero Image Reload or Flicker on Slide) */}
      <div className="relative w-full h-[185px] sm:h-[245px] md:h-[295px] lg:h-[325px] overflow-hidden bg-[#F1F5F9]">
        <motion.div
          animate={{ x: `-${currentIndex * 100}%` }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full h-full will-change-transform"
        >
          {banners.map((banner, idx) => (
            <div
              key={banner.id || idx}
              onClick={() => handleBannerClick(banner)}
              className={`w-full h-full shrink-0 relative ${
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
                className="w-full h-full object-cover object-center block"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/Web4.png';
                }}
              />
            </div>
          ))}
        </motion.div>
      </div>

      {/* Clean Minimal Progress Strip Below Media */}
      {activeCount > 1 && (
        <div className="bg-white border-t border-slate-100 px-4 py-2 flex items-center gap-3">
          <span className="text-[10px] font-mono font-bold text-[#64748B] tabular-nums shrink-0">
            {String(currentIndex + 1).padStart(2, '0')} / {String(activeCount).padStart(2, '0')}
          </span>
          <div className="flex-1 flex items-center gap-1.5">
            {banners.map((b, idx) => {
              const isActive = idx === currentIndex;
              const isPast = idx < currentIndex;
              return (
                <button
                  key={b.id || idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className="relative flex-1 h-1 rounded-full bg-slate-200/85 overflow-hidden cursor-pointer hover:bg-slate-300/90 transition-colors"
                >
                  {isActive && (
                    <motion.div
                      key={currentIndex}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                      style={{ transformOrigin: 'left center' }}
                      className="absolute inset-0 rounded-full bg-[#1DB96E]"
                    />
                  )}
                  {isPast && <div className="absolute inset-0 rounded-full bg-[#1DB96E]/45" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
