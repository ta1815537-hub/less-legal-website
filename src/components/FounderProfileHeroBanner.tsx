import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PageRoute } from '../types';
import { motion } from 'motion/react';
import { ArrowRight } from './icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import cyberDefenseBanner from '../assets/images/cyber_defense_shield_1794711488848.jpg';
import privacyVaultBanner from '../assets/images/privacy_vault_banner_1794711488673.jpg';

interface FounderProfileHeroBannerProps {
  onNavigate: (route: PageRoute) => void;
}

interface SlideData {
  id: string;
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

const SLIDE_INTERVAL_MS = 3000;

const FOUNDER_SLIDES: SlideData[] = [
  {
    id: 'slide-1',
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

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % FOUNDER_SLIDES.length);
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + FOUNDER_SLIDES.length) % FOUNDER_SLIDES.length);
  }, []);

  // Strictly continuous 3-second interval — unaffected by scrolling or hover
  useEffect(() => {
    const timer = setInterval(handleNext, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [handleNext]);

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
      className="relative w-full rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-[0_20px_50px_-14px_rgba(15,23,42,0.11),0_6px_22px_-8px_rgba(29,185,110,0.14)] cursor-pointer select-none"
    >
      {/* Top Crisp Architectural Accent Line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#1DB96E] via-[#0D9488] to-[#16A34A]" />

      <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
        {/* Left: Persistent Pre-Mounted Smooth Sliding Editorial Copy */}
        <div className="md:col-span-7 overflow-hidden bg-white">
          <motion.div
            animate={{ x: `-${currentIndex * 100}%` }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full h-full will-change-transform"
          >
            {FOUNDER_SLIDES.map((slide) => (
              <div
                key={slide.id}
                className="w-full shrink-0 p-6 sm:p-8 lg:p-9 flex flex-col justify-center space-y-3"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">
                  {pick(slide.kickerEn, slide.kickerHi, slide.kickerBn)}
                </div>

                <h2 className="font-display text-xl sm:text-2xl lg:text-[1.7rem] font-extrabold tracking-tight text-[#111827] leading-snug [text-wrap:balance]">
                  {pick(slide.headlineEn, slide.headlineHi, slide.headlineBn)}
                </h2>

                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-xl">
                  {pick(slide.sublineEn, slide.sublineHi, slide.sublineBn)}
                </p>

                <div className="pt-1">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1DB96E] text-white text-xs sm:text-sm font-bold whitespace-nowrap transition-colors shadow-[0_8px_18px_-4px_rgba(15,23,42,0.28)]">
                    <span>{pick(slide.ctaEn, slide.ctaHi, slide.ctaBn)}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right: Persistent Pre-Mounted Media Carousel Track (Zero Image Reload or Flicker) */}
        <div className="md:col-span-5 relative h-[180px] sm:h-[220px] md:h-auto min-h-[180px] md:min-h-[245px] overflow-hidden bg-[#F1F5F9]">
          <motion.div
            animate={{ x: `-${currentIndex * 100}%` }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full h-full will-change-transform"
          >
            {FOUNDER_SLIDES.map((slide) => (
              <div key={slide.id} className="w-full h-full shrink-0 relative">
                <img
                  src={slide.imageSrc}
                  alt={slide.headlineEn}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover object-center block"
                />
              </div>
            ))}
          </motion.div>

          {/* Subtle Feather Blend Edge */}
          <div className="hidden md:block pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white via-white/45 to-transparent z-10" />
          <div className="md:hidden pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-white to-transparent z-10" />
        </div>
      </div>

      {/* Bottom Slim Architectural Slide Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#F8FAFC] border-t border-slate-100 px-4 sm:px-6 py-2.5 flex items-center gap-3"
      >
        <span className="text-[10px] font-mono font-bold text-[#64748B] tabular-nums shrink-0">
          {String(currentIndex + 1).padStart(2, '0')} / {String(FOUNDER_SLIDES.length).padStart(2, '0')}
        </span>

        <div className="flex-1 flex items-center gap-2">
          {FOUNDER_SLIDES.map((s, idx) => {
            const isActive = idx === currentIndex;
            const isPast = idx < currentIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                className="relative flex-1 h-1 rounded-full bg-slate-200/90 overflow-hidden cursor-pointer hover:bg-slate-300 transition-colors"
              >
                {isActive && (
                  <motion.div
                    key={currentIndex}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: SLIDE_INTERVAL_MS / 1000, ease: 'linear' }}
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
    </div>
  );
};
