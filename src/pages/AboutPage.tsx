import React from 'react';
import { PageRoute } from '../types';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  Scale,
  CheckCircle2,
  ShieldAlert,
  BookOpen,
  ArrowRight,
  Compass
} from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const ab = translations[language].about;
  const hm = translations[language].home;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 space-y-8 text-[#111827]">
      {/* Back Button */}
      <div className="flex items-center justify-start">
        <button
          onClick={() => onNavigate('home')}
          className="text-xs font-semibold text-[#475569] hover:text-[#16A34A] inline-flex items-center gap-1.5 transition-colors cursor-pointer bg-white border border-slate-200 hover:border-[#1DB96E]/40 px-3.5 py-1.5 rounded-full whitespace-nowrap shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
          <span>{isHindi ? 'होम पर वापस जाएं' : 'Back to Home'}</span>
        </button>
      </div>

      {/* 1. Header */}
      <section className="text-center space-y-3 max-w-3xl mx-auto">
        <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
          {ab.badge}
        </span>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#111827] leading-snug">
          {ab.title}
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          {ab.subtitle}
        </p>
      </section>

      {/* 2. Official Independence & Non-Government Declaration */}
      <section className="p-6 sm:p-7 rounded-3xl bg-[#FFFBEB] border border-amber-200 space-y-3 shadow-sm">
        <div className="flex items-center gap-2.5 text-amber-700">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <h2 className="text-sm sm:text-base font-bold text-[#111827]">
            {ab.declarationTitle}
          </h2>
        </div>
        <div className="space-y-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
          <p>{ab.declarationP1}</p>
          <p className="text-[#64748B]">{ab.declarationP2}</p>
        </div>
      </section>

      {/* 3. What is Less Legal & On-Device Privacy */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="mod-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <div className="w-8 h-8 rounded-xl bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-2.5">{ab.whatIsTitle}</h2>
          </div>

          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {ab.whatIsDesc}
          </p>

          <ul className="space-y-2 pt-1">
            <li className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-[#334155] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
              <span>{ab.whatIsItem1}</span>
            </li>
            <li className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-[#334155] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
              <span>{ab.whatIsItem2}</span>
            </li>
          </ul>
        </div>

        <div className="mod-card p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <div className="w-8 h-8 rounded-xl bg-[#E0F2FE] border border-sky-200 text-[#2563EB] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-2.5">{ab.privacyTitle}</h2>
          </div>

          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {ab.privacyDesc}
          </p>

          <ul className="space-y-2 pt-1">
            <li className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-[#334155] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span>{ab.privacyItem1}</span>
            </li>
            <li className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-[#334155] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span>{ab.privacyItem2}</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 4. Our Core Principles */}
      <section className="space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base sm:text-xl font-bold text-[#111827] tracking-tight border-l-[3px] border-[#1DB96E] pl-2.5">
            {ab.principlesTitle}
          </h2>
          <p className="text-xs text-[#64748B] mt-1">{ab.principlesSub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="mod-card p-5 rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-xl bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#111827]">{ab.p1Title}</h3>
            <p className="text-xs text-[#475569] leading-relaxed">{ab.p1Desc}</p>
          </div>

          <div className="mod-card p-5 rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-xl bg-[#E0F2FE] border border-sky-200 text-[#2563EB] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#111827]">{ab.p2Title}</h3>
            <p className="text-xs text-[#475569] leading-relaxed">{ab.p2Desc}</p>
          </div>

          <div className="mod-card p-5 rounded-2xl space-y-2">
            <div className="w-8 h-8 rounded-xl bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#111827]">{ab.p3Title}</h3>
            <p className="text-xs text-[#475569] leading-relaxed">{ab.p3Desc}</p>
          </div>
        </div>
      </section>

      {/* 5. Why Less Creation (5 Brand Philosophy Pillars) */}
      <section className="mod-card p-6 sm:p-8 rounded-3xl space-y-5">
        <div className="space-y-1 border-b border-slate-200 pb-3">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#16A34A]">
            {hm.whyBadge}
          </span>
          <h2 className="text-base sm:text-xl font-bold text-[#111827] tracking-tight border-l-[3px] border-[#1DB96E] pl-2.5">
            {hm.whyTitle}
          </h2>
          <p className="text-xs text-[#64748B]">{hm.whySubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {hm.whyPillars.map((pillar, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5"
            >
              <div className="text-[10px] font-mono font-bold text-[#2563EB]">
                {pillar.label}
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#111827]">
                {pillar.title}
              </h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#E8F8F0] to-[#F0F9FF] border border-[#1DB96E]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs sm:text-sm font-bold text-[#111827]">
              {hm.whyClosingTitle}
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              {hm.whyClosingText}
            </p>
          </div>

          <button
            onClick={() => onNavigate('founder')}
            className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-sm"
          >
            <span>{isHindi ? 'संस्थापक विज़न पढ़ें' : 'Read Founder Vision'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
};
