import React from 'react';
import { PageRoute } from '../types';
import { ArrowLeft, ShieldAlert, FileText, CheckCircle2, ArrowRight } from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations';

interface TermsPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const tp = translations[language].termsPage;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 space-y-6 text-[#111827]">
      {/* Back Button */}
      <div className="flex items-center justify-start">
        <button
          onClick={() => onNavigate('home')}
          className="text-xs font-semibold text-[#475569] hover:text-[#111827] inline-flex items-center gap-1.5 transition-colors cursor-pointer bg-white border border-slate-200 hover:border-[#1DB96E]/50 px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0 shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
          <span>{isHindi ? 'होमपेज पर लौटें' : 'Back to Home'}</span>
        </button>
      </div>

      {/* Header */}
      <div className="mod-card p-6 sm:p-8 space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>{tp.badge}</span>
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight leading-snug border-l-[3px] border-[#1DB96E] pl-3">
          {tp.title}
        </h1>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-medium">
          <span>{tp.effectiveDate}</span>
          <span>•</span>
          <span>{tp.lastUpdated}</span>
          <span>•</span>
          <span className="text-[#16A34A] font-semibold">{tp.appScope}</span>
        </div>
      </div>

      {/* Informational & No Legal Advice Banner */}
      <div className="p-5 rounded-2xl bg-[#FFFBEB] border border-amber-200 space-y-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-800">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{tp.disclaimerBannerTitle}</span>
        </div>
        <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed">
          {tp.disclaimerBannerText}
        </p>
      </div>

      {/* 8 Sections Content */}
      <div className="space-y-4 text-xs sm:text-sm text-[#475569] leading-relaxed">
        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{tp.sec1Title}</h2>
          <p>{tp.sec1Text}</p>
        </section>

        <section className="mod-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{tp.sec2Title}</h2>
          <p>{tp.sec2Text}</p>
          <ul className="space-y-2">
            {tp.sec2Bullets.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-[#475569]">
                <CheckCircle2 className="w-4 h-4 text-[#1DB96E] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mod-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{tp.sec3Title}</h2>
          <p>{tp.sec3Text}</p>
          <ul className="space-y-2">
            {tp.sec3Bullets.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-[#475569]">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{tp.sec4Title}</h2>
          <p>{tp.sec4Text}</p>
        </section>

        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{tp.sec5Title}</h2>
          <p>{tp.sec5Text}</p>
        </section>

        <section className="mod-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{tp.sec6Title}</h2>
          <p>{tp.sec6Text}</p>
          <ul className="space-y-2">
            {tp.sec6Bullets.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-[#475569]">
                <span className="text-[#1DB96E] font-bold shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{tp.sec7Title}</h2>
          <p>{tp.sec7Text}</p>
        </section>

        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{tp.sec8Title}</h2>
          <p>{tp.sec8Text}</p>
        </section>
      </div>

      {/* Footer Navigation */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onNavigate('privacy')}
          className="text-xs font-semibold text-[#475569] hover:text-[#111827] cursor-pointer transition-colors bg-white border border-slate-200 hover:border-[#1DB96E]/50 px-4 py-2 rounded-full whitespace-nowrap shrink-0"
        >
          {tp.readPrivacy}
        </button>

        <button
          onClick={() => onNavigate('refund')}
          className="text-xs font-bold text-white bg-[#1DB96E] hover:bg-[#16A34A] cursor-pointer transition-colors px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
        >
          <span>{tp.readRefund}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
};
