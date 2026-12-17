import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PageRoute } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from './icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import cyberDefenseBanner from '../assets/images/cyber_defense_shield_1794711488848.jpg';

interface FounderProfileHeroBannerProps {
  onNavigate: (route: PageRoute) => void;
}

interface SlideData {
  id: string;
  tabEn: string;
  tabHi: string;
  tabBn: string;
  kickerEn: string;
  kickerHi: string;
  kickerBn: string;
  headlineEn: string;
  headlineHi: string;
  headlineBn: string;
  sublineEn: string;
  sublineHi: string;
  sublineBn: string;
  ctaEn: string;
  ctaHi: string;
  ctaBn: string;
  imageSrc: string;
  imagePositionClass?: string;
  targetRoute: PageRoute;
}

const SLIDE_INTERVAL_MS = 4000;

const FOUNDER_SLIDES: SlideData[] = [
  {
    id: 'slide-founder',
    tabEn: 'Founder',
    tabHi: 'संस्थापक',
    tabBn: 'প্রতিষ্ঠাতা',
    kickerEn: 'Advocate · Allahabad High Court',
    kickerHi: 'अधिवक्ता · इलाहाबाद उच्च न्यायालय',
    kickerBn: 'অ্যাডভোকেট · এলাহাবাদ হাইকোর্ট',
    headlineEn: 'Advocate Anurag Gurauli',
    headlineHi: 'अधिवक्ता अनुराग गुरौली',
    headlineBn: 'অ্যাডভোকেট অনুরাগ গুরৌলি',
    sublineEn: 'Statutory defense against digital arrest, cyber extortion & online financial fraud.',
    sublineHi: 'डिजिटल अरेस्ट, साइबर जबरन वसूली और ऑनलाइन वित्तीय फ्रॉड से नागरिकों की विधिक सुरक्षा।',
    sublineBn: 'ডিজিটাল অ্যারেস্ট, সাইবার প্রতারণা ও অনলাইন আর্থিক জালিয়াতি থেকে আইনি সুরক্ষা।',
    ctaEn: 'Founder Dossier',
    ctaHi: 'संस्थापक परिचय',
    ctaBn: 'প্রতিষ্ঠাতার পরিচিতি',
    imageSrc: '/Web4.png',
    imagePositionClass: 'object-[50%_22%]',
    targetRoute: 'founder',
  },
  {
    id: 'slide-cyber',
    tabEn: '1930 Rescue',
    tabHi: 'धारा 1930',
    tabBn: '১৯৩০ সুরক্ষা',
    kickerEn: 'Cyber Defense · Helpline 1930',
    kickerHi: 'साइबर सुरक्षा · हेल्पलाइन 1930',
    kickerBn: 'সাইবার সুরক্ষা · হেল্পলাইন ১৯৩০',
    headlineEn: 'Section 1930 Rescue Protocol',
    headlineHi: 'धारा 1930 त्वरित रिकवरी नियम',
    headlineBn: '১৯৩০ সাইবার সুরক্ষা ও পুনরুদ্ধার নিয়ম',
    sublineEn: 'Immediate legal steps for zero-liability banking refunds & scam reporting.',
    sublineHi: 'बैंक शून्य देयता नियम और साइबर अपराध दर्ज करने की त्वरित वैधानिक प्रक्रिया।',
    sublineBn: 'ব্যাংক জিরো-লায়াবিলিটি রিফান্ড ও সাইবার প্রতারণা রিপোর্ট করার দ্রুত আইনি প্রক্রিয়া।',
    ctaEn: 'Read Safety Guides',
    ctaHi: 'सुरक्षा गाइड पढ़ें',
    ctaBn: 'গাইড পড়ুন',
    imageSrc: cyberDefenseBanner,
    imagePositionClass: 'object-center',
    targetRoute: 'articles',
  },
];

export const FounderProfileHeroBanner: React.FC<FounderProfileHeroBannerProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % FOUNDER_SLIDES.length);
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + FOUNDER_SLIDES.length) % FOUNDER_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isHovered || FOUNDER_SLIDES.length <= 1) return;
    const timer = setInterval(handleNext, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isHovered, handleNext, currentIndex]);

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

  const activeSlide = FOUNDER_SLIDES[currentIndex] || FOUNDER_SLIDES[0];

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onClick={() => {
        if (didSwipeRef.current) {
          didSwipeRef.current = false;
          return;
        }
        onNavigate(activeSlide.targetRoute);
      }}
      style={{ touchAction: 'pan-y' }}
      className="relative w-full rounded-2xl sm:rounded-[24px] bg-gradient-to-br from-white via-white to-[#F2FBF6] border border-slate-200/85 overflow-hidden shadow-[0_14px_34px_-14px_rgba(15,23,42,0.10),0_4px_14px_-6px_rgba(29,185,110,0.09)] hover:border-emerald-200/90 transition-colors cursor-pointer select-none group"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Compact Clean Typographic Editorial Column */}
        <div className="lg:col-span-7 p-4 sm:p-5 lg:p-6 flex flex-col justify-between gap-3.5 relative z-10">
          <div className="min-h-[116px] sm:min-h-[126px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2"
              >
                <div className="text-[11px] font-bold tracking-[0.04em] text-[#16A34A] truncate">
                  {pick(activeSlide.kickerEn, activeSlide.kickerHi, activeSlide.kickerBn)}
                </div>

                <h2 className="font-display text-lg sm:text-xl lg:text-[1.45rem] font-extrabold tracking-tight text-[#111827] leading-snug [text-wrap:balance]">
                  {pick(activeSlide.headlineEn, activeSlide.headlineHi, activeSlide.headlineBn)}
                </h2>

                <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed max-w-xl line-clamp-2">
                  {pick(activeSlide.sublineEn, activeSlide.sublineHi, activeSlide.sublineBn)}
                </p>

                <div className="pt-1">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111827] group-hover:bg-[#1DB96E] text-white text-xs font-bold whitespace-nowrap transition-colors shadow-[0_8px_18px_-6px_rgba(15,23,42,0.24)]">
                    <span>{pick(activeSlide.ctaEn, activeSlide.ctaHi, activeSlide.ctaBn)}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Clean Number-Free Slide Selector & Arrows */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="pt-2.5 border-t border-slate-200/75 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/80 border border-slate-200/60">
              {FOUNDER_SLIDES.map((s, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive ? 'text-[#065F46] font-bold' : 'text-[#64748B] hover:text-[#111827]'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="founderChapterTabActive"
                        transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-white border border-emerald-200/80 shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{pick(s.tabEn, s.tabHi, s.tabBn)}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured highlight"
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-[#ECFDF5] text-[#475569] hover:text-[#16A34A] border border-slate-200/70 flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured highlight"
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-[#ECFDF5] text-[#475569] hover:text-[#16A34A] border border-slate-200/70 flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Compact Rounded Showcase Frame */}
        <div className="lg:col-span-5 p-2 sm:p-2.5 lg:py-3 lg:pr-3 lg:pl-0 flex">
          <div className="relative w-full h-[168px] sm:h-[192px] lg:h-[214px] rounded-xl sm:rounded-[18px] overflow-hidden bg-slate-950 flex-1">
            {FOUNDER_SLIDES.map((slide, idx) => {
              const isActive = idx === currentIndex;
              return (
                <motion.div
                  key={slide.id}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    scale: isActive ? 1 : 1.04,
                  }}
                  transition={{
                    opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                    scale: { duration: isActive ? 4.2 : 0.5, ease: [0.16, 1, 0.3, 1] },
                  }}
                  style={{ zIndex: isActive ? 2 : 1 }}
                  className="absolute inset-0 w-full h-full will-change-transform"
                >
                  <img
                    src={slide.imageSrc}
                    alt={
                      slide.id === 'slide-founder'
                        ? 'Anurag Gurauli - Advocate and Founder of Less Creation'
                        : slide.headlineEn
                    }
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className={`w-full h-full object-cover block transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
                      slide.imagePositionClass || 'object-center'
                    }`}
                  />
                </motion.div>
              );
            })}

            {/* Subtle Bottom Scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-slate-950/35 via-transparent to-transparent"
            />

            {/* Embedded Hairline Timer Progress Bar */}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2.5px] bg-white/15 z-20">
              <motion.div
                key={`founder-progress-${currentIndex}-${isHovered ? 'paused' : 'live'}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isHovered ? 0.35 : 1 }}
                transition={{
                  duration: isHovered ? 0.25 : SLIDE_INTERVAL_MS / 1000,
                  ease: 'linear',
                }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-gradient-to-r from-[#34D399] via-[#1DB96E] to-[#16A34A]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
