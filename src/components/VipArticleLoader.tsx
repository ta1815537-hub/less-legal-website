import React from 'react';
import { motion } from 'motion/react';
import { Scale, ShieldCheck } from './icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';

interface VipArticleLoaderProps {
  variant?: 'editorial-grid' | 'reader';
  cardCount?: number;
}

export const VipArticleLoader: React.FC<VipArticleLoaderProps> = ({
  variant = 'editorial-grid',
  cardCount = 3
}) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  if (variant === 'reader') {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 space-y-6 text-[#111827]">
        {/* Editorial Reader Status Strip */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)] p-5 sm:p-6">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 left-0 h-[2.5px] w-1/2 bg-gradient-to-r from-transparent via-[#1DB96E] to-[#16A34A] pointer-events-none"
          />

          <div className="flex items-center gap-4">
            <div className="relative w-11 h-11 rounded-xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center shrink-0">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0.5 rounded-[10px] border border-dashed border-[#1DB96E]/45 pointer-events-none"
              />
              <Scale className="w-5 h-5 text-[#16A34A]" />
            </div>

            <div className="space-y-1 min-w-0">
              <div className="font-display text-xs sm:text-sm font-bold text-[#111827] tracking-tight">
                {isHindi ? 'संपादकीय लेख लोड हो रहा है...' : 'Loading Legal & Cyber Publication...'}
              </div>
              <div className="text-[11px] text-[#64748B]">
                {isHindi ? 'सुरक्षित क्लाउड आर्काइव से सत्यापित सामग्री प्राप्त की जा रही है' : 'Retrieving verified publication from archive'}
              </div>
            </div>
          </div>
        </div>

        {/* Clean White 9mod Article Skeleton */}
        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)] p-6 sm:p-8 space-y-6 relative overflow-hidden">
          <div className="space-y-5">
            <div className="h-5 w-32 rounded-full mod-shimmer" />
            <div className="space-y-2.5">
              <div className="h-7 w-11/12 rounded-lg mod-shimmer" />
              <div className="h-7 w-3/4 rounded-lg mod-shimmer" />
            </div>
            <div className="h-44 sm:h-64 w-full rounded-xl mod-shimmer border border-slate-100" />
            <div className="space-y-2.5 pt-2">
              <div className="h-3.5 w-full rounded mod-shimmer" />
              <div className="h-3.5 w-full rounded mod-shimmer" />
              <div className="h-3.5 w-5/6 rounded mod-shimmer" />
              <div className="h-3.5 w-4/5 rounded mod-shimmer" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Mint Scan Status Bar */}
      <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_16px_rgba(15,23,42,0.04)] px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-4">
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '200%' }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-0 left-0 h-[2.5px] w-1/2 bg-gradient-to-r from-transparent via-[#1DB96E] to-[#16A34A] pointer-events-none"
        />

        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative w-9 h-9 rounded-xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center shrink-0">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0.5 rounded-[9px] border border-dashed border-[#1DB96E]/50 pointer-events-none"
            />
            <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
          </div>

          <div className="min-w-0">
            <div className="font-display text-xs font-bold text-[#111827] truncate">
              {isHindi ? 'संपादकीय लेख लोड हो रहे हैं...' : 'Loading Editorial Publications...'}
            </div>
            <div className="text-[11px] text-[#64748B] truncate">
              {isHindi ? 'अधिवक्ता अनुराग गुरौली का विधिक संग्रह' : 'Advocate Anurag Gurauli Legal Archive'}
            </div>
          </div>
        </div>

        {/* Smooth 3-Bar Mint Equalizer Animation */}
        <div className="flex items-end gap-1 h-4 shrink-0" aria-hidden="true">
          {[0, 0.2, 0.4].map((delay, i) => (
            <motion.span
              key={i}
              animate={{ scaleY: [0.35, 1, 0.35], opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 0.9, repeat: Infinity, delay, ease: 'easeInOut' }}
              className="w-1 h-4 rounded-full bg-gradient-to-t from-[#16A34A] to-[#22C55E] origin-bottom"
            />
          ))}
        </div>
      </div>

      {/* 9mod 3-Column Clean White Card Skeletons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: cardCount }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_4px_20px_rgba(15,23,42,0.04)] overflow-hidden"
          >
            <div className="aspect-[16/9] mod-shimmer border-b border-slate-100" />
            <div className="p-5 space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="h-5 w-20 rounded-full bg-[#EFF6FF] mod-shimmer" />
                <div className="h-3 w-24 rounded mod-shimmer" />
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-[3px] h-10 rounded-full bg-[#1DB96E]/35 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-11/12 rounded mod-shimmer" />
                  <div className="h-4 w-3/4 rounded mod-shimmer" />
                </div>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="h-3 w-full rounded mod-shimmer" />
                <div className="h-3 w-2/3 rounded mod-shimmer" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
