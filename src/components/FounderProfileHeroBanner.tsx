import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PageRoute } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from './icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import cyberDefenseBanner from '../assets/images/cyber_defense_shield_1794711488848.jpg';
import privacyVaultBanner from '../assets/images/privacy_vault_banner_1794711488673.jpg';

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
  targetRoute: PageRoute;
}

const SLIDE_INTERVAL_MS = 3800;

const FOUNDER_SLIDES: SlideData[] = [
  {
    id: 'slide-1',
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
    targetRoute: 'founder',
  },
  {
    id: 'slide-2',
    tabEn: '1930 Rescue',
    tabHi: 'धारा 1930',
    tabBn: '১৯৩০ সুরক্ষা',
    kickerEn: 'Cyber Rescue · Helpline 1930',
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
    targetRoute: 'articles',
  },
  {
    id: 'slide-3',
    tabEn: '29+ Utilities',
    tabHi: '29+ टूल्स',
    tabBn: '২৯+ টুলস',
    kickerEn: 'On-Device Utilities · Local Processing',
    kickerHi: 'ऑन-डिवाइस टूल्स · निजी उपयोगिता',
    kickerBn: 'অন-ডিভাইস টুলস · সম্পূর্ণ ব্যক্তিগত',
    headlineEn: '29+ Private On-Device Utilities',
    headlineHi: '29+ सुरक्षित ऑन-डिवाइस टूल्स',
    headlineBn: '২৯+ সুরক্ষিত অন-ডিভাইস টুলস',
    sublineEn: 'Zero-upload client-side tools where confidential files never leave your device.',
    sublineHi: 'क्लाइंट-साइड तकनीक — आपके दस्तावेज कभी किसी सर्वर पर अपलोड नहीं होते।',
    sublineBn: 'ক্লায়েন্ট-সাইড প্রযুক্তি—আপনার নথি কখনোই কোনো সার্ভারে আপলোড হয় না।',
    ctaEn: 'Explore Tools',
    ctaHi: 'टूल्स देखें',
    ctaBn: 'টুলস দেখুন',
    imageSrc: privacyVaultBanner,
    targetRoute: 'tools',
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
    if (isHovered) return;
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

  const activeSlide = FOUNDER_SLIDES[currentIndex];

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
      className="relative w-full rounded-[24px] sm:rounded-[30px] bg-gradient-to-br from-white via-white to-[#ECFDF5]/70 border border-slate-200/85 overflow-hidden shadow-[0_24px_60px_-18px_rgba(15,23,42,0.12),0_8px_24px_-8px_rgba(29,185,110,0.12)] cursor-pointer select-none group"
    >
      {/* Subtle Ambient Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#1DB96E]/10 blur-3xl"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Crisp Typographic Editorial Column + Chapter Tabs */}
        <div className="lg:col-span-7 p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-6 relative z-10">
          <div className="min-h-[155px] sm:min-h-[168px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#16A34A]">
                  <span className="font-mono tabular-nums text-[#0F172A]">
                    {String(currentIndex + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="truncate">{pick(activeSlide.kickerEn, activeSlide.kickerHi, activeSlide.kickerBn)}</span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl lg:text-[1.8rem] font-extrabold tracking-tight text-[#111827] leading-snug [text-wrap:balance]">
                  {pick(activeSlide.headlineEn, activeSlide.headlineHi, activeSlide.headlineBn)}
                </h2>

                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-xl">
                  {pick(activeSlide.sublineEn, activeSlide.sublineHi, activeSlide.sublineBn)}
                </p>

                <div className="pt-1.5">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111827] group-hover:bg-[#1DB96E] text-white text-xs sm:text-sm font-bold whitespace-nowrap transition-colors shadow-[0_10px_24px_-6px_rgba(15,23,42,0.28)]">
                    <span>{pick(activeSlide.ctaEn, activeSlide.ctaHi, activeSlide.ctaBn)}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Single-Line Chapter Selector */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="pt-3 border-t border-slate-200/75 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          >
            {FOUNDER_SLIDES.map((s, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative flex-1 min-w-[100px] px-3 py-2 rounded-xl text-left transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive ? 'text-[#065F46]' : 'text-[#64748B] hover:text-[#111827] hover:bg-slate-100/70'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="founderChapterTabActive"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#ECFDF5] border border-[#1DB96E]/35"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-1.5">
                    <span
                      className={`font-mono text-[10px] font-bold tabular-nums shrink-0 ${
                        isActive ? 'text-[#16A34A]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-semibold truncate">
                      {pick(s.tabEn, s.tabHi, s.tabBn)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Inset Rounded Cinema Viewport with Crossfade + Ken Burns Zoom */}
        <div className="lg:col-span-5 p-2 sm:p-3 lg:py-3.5 lg:pr-3.5 lg:pl-0 flex">
          <div className="relative w-full min-h-[210px] sm:min-h-[250px] lg:min-h-[290px] rounded-[18px] sm:rounded-[20px] overflow-hidden bg-slate-950 flex-1">
            {FOUNDER_SLIDES.map((slide, idx) => {
              const isActive = idx === currentIndex;
              return (
                <motion.div
                  key={slide.id}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    scale: isActive ? 1 : 1.06,
                  }}
                  transition={{
                    opacity: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                    scale: { duration: isActive ? 4.2 : 0.6, ease: [0.16, 1, 0.3, 1] },
                  }}
                  style={{ zIndex: isActive ? 2 : 1 }}
                  className="absolute inset-0 w-full h-full will-change-transform"
                >
                  <img
                    src={slide.imageSrc}
                    alt={
                      slide.id === 'slide-1'
                        ? 'Anurag Gurauli - Advocate and Founder of Less Creation'
                        : slide.headlineEn
                    }
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover object-center block transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </motion.div>
              );
            })}

            {/* Subtle Bottom Contrast Scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-slate-950/65 via-transparent to-transparent"
            />

            {/* Floating Glass Controls Over Media Corner */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1 p-1 rounded-xl bg-slate-950/55 backdrop-blur-md border border-white/15 shadow-lg"
            >
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured highlight"
                className="w-7 h-7 rounded-lg hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 text-[10.5px] font-mono font-bold text-white/90 tabular-nums whitespace-nowrap">
                {String(currentIndex + 1).padStart(2, '0')}/{String(FOUNDER_SLIDES.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured highlight"
                className="w-7 h-7 rounded-lg hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Embedded Hairline Timer Progress Bar */}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15 z-20">
              <motion.div
                key={`founder-progress-${currentIndex}-${isHovered ? 'paused' : 'live'}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isHovered ? 0.35 : 1 }}
                transition={{
                  duration: isHovered ? 0.25 : SLIDE_INTERVAL_MS / 1000,
                  ease: 'linear',
                }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full bg-gradient-to-r from-[#34D399] via-[#1DB96E] to-[#38BDF8]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
