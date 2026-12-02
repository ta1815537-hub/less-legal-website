import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PageRoute } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, UserCheck, Wrench } from './icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import cyberDefenseBanner from '../assets/images/cyber_defense_shield_1794711488848.jpg';
import privacyVaultBanner from '../assets/images/privacy_vault_banner_1794711488673.jpg';

interface FounderProfileHeroBannerProps {
  onNavigate: (route: PageRoute) => void;
}

interface SlideData {
  id: string;
  tagEn: string;
  tagHi: string;
  headlineEn: string;
  headlineHi: string;
  sublineEn: string;
  sublineHi: string;
  ctaEn: string;
  ctaHi: string;
  imageSrc: string;
  targetRoute: PageRoute;
  icon: React.ElementType;
}

const SLIDE_INTERVAL_MS = 5500;

const FOUNDER_SLIDES: SlideData[] = [
  {
    id: 'slide-1',
    tagEn: 'HIGH COURT ADVOCATE • FOUNDER',
    tagHi: 'उच्च न्यायालय अधिवक्ता • संस्थापक',
    headlineEn: 'Advocate Anurag Gurauli',
    headlineHi: 'अधिवक्ता अनुराग गुरौली',
    sublineEn: 'Defending citizens against digital arrest, cyber extortion & online financial fraud.',
    sublineHi: 'डिजिटल अरेस्ट, साइबर जबरन वसूली और ऑनलाइन वित्तीय फ्रॉड से नागरिकों की विधिक सुरक्षा।',
    ctaEn: 'Founder Dossier',
    ctaHi: 'संस्थापक विवरण',
    imageSrc: '/Web4.png',
    targetRoute: 'founder',
    icon: UserCheck,
  },
  {
    id: 'slide-2',
    tagEn: 'CYBER RESCUE • SECTION 1930',
    tagHi: 'साइबर सुरक्षा • धारा 1930',
    headlineEn: 'Section 1930 Rescue Protocol',
    headlineHi: 'धारा 1930 त्वरित रिकवरी नियम',
    sublineEn: 'Statutory legal guidance on zero-liability banking refunds & scam reporting.',
    sublineHi: 'बैंक शून्य देयता नियम और साइबर अपराध दर्ज करने की त्वरित वैधानिक प्रक्रिया।',
    ctaEn: 'Read Guides',
    ctaHi: 'सुरक्षा गाइड पढ़ें',
    imageSrc: cyberDefenseBanner,
    targetRoute: 'articles',
    icon: ShieldCheck,
  },
  {
    id: 'slide-3',
    tagEn: 'ZERO-UPLOAD • LOCAL TOOLS',
    tagHi: 'जीरो-अपलोड • ऑन-डिवाइस टूल्स',
    headlineEn: '29+ Private On-Device Utilities',
    headlineHi: '29+ सुरक्षित ऑन-डिवाइस टूल्स',
    sublineEn: 'Client-side processing where confidential legal files never leave your device.',
    sublineHi: 'क्लाइंट-साइड तकनीक — आपके दस्तावेज कभी किसी सर्वर पर अपलोड नहीं होते।',
    ctaEn: 'Open Tools',
    ctaHi: 'टूल्स देखें',
    imageSrc: privacyVaultBanner,
    targetRoute: 'tools',
    icon: Wrench,
  },
];

export const FounderProfileHeroBanner: React.FC<FounderProfileHeroBannerProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  const [[currentIndex, direction], setSlideState] = useState<[number, number]>([0, 1]);
  const [isPaused, setIsPaused] = useState(false);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const handleNext = useCallback(() => {
    setSlideState(([prev]) => [(prev + 1) % FOUNDER_SLIDES.length, 1]);
  }, []);

  const handlePrev = useCallback(() => {
    setSlideState(([prev]) => [(prev - 1 + FOUNDER_SLIDES.length) % FOUNDER_SLIDES.length, -1]);
  }, []);

  const goToSlide = useCallback((idx: number) => {
    setSlideState(([prev]) => [idx, idx >= prev ? 1 : -1]);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(handleNext, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPaused, handleNext]);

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

  const currentSlide = FOUNDER_SLIDES[currentIndex];
  const SlideIcon = currentSlide.icon;

  const textVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? 22 : -22,
    }),
    center: {
      opacity: 1,
      x: 0,
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? -22 : 22,
    }),
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onClick={() => {
        if (didSwipeRef.current) {
          didSwipeRef.current = false;
          return;
        }
        onNavigate(currentSlide.targetRoute);
      }}
      style={{ touchAction: 'pan-y' }}
      className="relative w-full rounded-2xl sm:rounded-3xl bg-[#070B12] border border-slate-800/90 hover:border-[#1DB96E]/60 overflow-hidden shadow-[0_22px_50px_-12px_rgba(15,23,42,0.42),0_10px_26px_-6px_rgba(29,185,110,0.18)] transition-all cursor-pointer select-none group"
    >
      {/* Top Emerald Specular Edge & Ambient Spotlight Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#1DB96E] via-emerald-300/70 to-transparent z-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 w-56 h-56 rounded-full bg-[#1DB96E]/15 blur-3xl z-10"
      />

      {/* Subtle Architectural Dot Pattern Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 z-10"
        style={{
          backgroundImage: 'radial-gradient(rgba(74, 222, 128, 0.25) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      {/* Synchronized Background Visual */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#070B12]">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img
            key={currentSlide.id}
            src={currentSlide.imageSrc}
            alt={currentSlide.headlineEn}
            draggable={false}
            loading="eager"
            initial={{ opacity: 0, scale: 1.07 }}
            animate={{ opacity: 0.42, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{
              opacity: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 5.5, ease: 'easeOut' },
            }}
            className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-[#060A11] via-[#060A11]/92 sm:via-[#060A11]/80 to-[#060A11]/35 z-10 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060A11] via-transparent to-[#060A11]/40 z-10 pointer-events-none" />
      </div>

      {/* Editorial Content + Side Visual Medallion */}
      <div className="relative z-20 min-h-[180px] sm:min-h-[210px] p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-6 my-auto">
          <div className="w-full max-w-xl">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={currentSlide.id}
                custom={direction}
                variants={textVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2.5"
              >
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300 shadow-[0_6px_16px_rgba(16,185,129,0.2)]">
                  <SlideIcon className="w-3 h-3 text-[#4ADE80] shrink-0" />
                  <span>{isHindi ? currentSlide.tagHi : currentSlide.tagEn}</span>
                </div>

                <div className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="w-1 rounded-full bg-gradient-to-b from-[#4ADE80] to-[#16A34A] shrink-0 self-stretch my-0.5 shadow-[0_0_12px_rgba(74,222,128,0.65)]" />
                  <h2 className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-white leading-snug">
                    {isHindi ? currentSlide.headlineHi : currentSlide.headlineEn}
                  </h2>
                </div>

                <p className="text-xs sm:text-sm text-slate-200 font-normal leading-relaxed max-w-lg line-clamp-2 pl-3.5">
                  {isHindi ? currentSlide.sublineHi : currentSlide.sublineEn}
                </p>

                <div className="pt-1 pl-3.5">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#1DB96E] to-[#16A34A] text-white text-xs font-bold whitespace-nowrap shadow-[0_8px_22px_rgba(29,185,110,0.42)] group-hover:shadow-[0_12px_28px_rgba(29,185,110,0.55)] transition-all">
                    <span>{isHindi ? currentSlide.ctaHi : currentSlide.ctaEn}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Desktop Stylish Floating Glass Icon Crest */}
          <div className="hidden md:flex items-center gap-3 shrink-0 pr-2">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#4ADE80] shadow-[0_18px_38px_rgba(0,0,0,0.55),0_0_24px_rgba(29,185,110,0.28)]">
              <SlideIcon className="w-7 h-7" />
            </div>
          </div>
        </div>

        {/* Synchronized Progress, Arrows & Slide Indicators */}
        <div className="w-full flex items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex-1 max-w-[140px] sm:max-w-[200px] h-1.5 bg-white/15 rounded-full overflow-hidden">
            <motion.div
              key={`${currentIndex}-${isPaused}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: isPaused ? 0 : SLIDE_INTERVAL_MS / 1000, ease: 'linear' }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-[#1DB96E] to-[#4ADE80]"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/10 border border-white/10 backdrop-blur-sm">
              {FOUNDER_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToSlide(idx);
                  }}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentIndex ? 'w-6 bg-[#4ADE80]' : 'w-2 bg-white/35 hover:bg-white/65'
                  }`}
                />
              ))}
            </div>

            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Previous slide"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-[#1DB96E] text-white border border-white/15 flex items-center justify-center transition-all cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Next slide"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-[#1DB96E] text-white border border-white/15 flex items-center justify-center transition-all cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
