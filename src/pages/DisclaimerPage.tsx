import React from 'react';
import { PageRoute } from '../types';
import { ArrowLeft, Scale, ShieldAlert, AlertTriangle, ArrowRight } from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations';

interface DisclaimerPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const DisclaimerPage: React.FC<DisclaimerPageProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const dp = translations[language].disclaimerPage;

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
          <Scale className="w-3.5 h-3.5 shrink-0" />
          <span>{dp.badge}</span>
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight leading-snug border-l-[3px] border-[#1DB96E] pl-3">
          {dp.title}
        </h1>

        <p className="text-xs text-[#64748B] font-medium">
          {dp.scopeNotice}
        </p>
      </div>

      {/* BCI Compliance Banner */}
      <div className="p-5 rounded-2xl bg-[#FFFBEB] border border-amber-200 space-y-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-800">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{isHindi ? 'बार काउंसिल ऑफ इंडिया (BCI) अनुपालन सूचना' : 'Bar Council of India (BCI) Compliance Notice'}</span>
        </div>
        <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed">
          {isHindi
            ? 'बार काउंसिल ऑफ इंडिया के नियमों के अनुसार किसी भी अधिवक्ता द्वारा विज्ञापन या प्रचार की अनुमति नहीं है। यह वेबसाइट केवल आम नागरिकों में साइबर सुरक्षा, विधिक अधिकारों और डिजिटल साक्षरता के प्रसार हेतु एक स्वतंत्र शैक्षणिक व जन-जागरूकता पहल है।'
            : 'Under the rules of the Bar Council of India, advocates are prohibited from soliciting work or advertising. This platform is strictly an independent educational and public cyber-awareness initiative dedicated to digital safety and statutory literacy.'}
        </p>
      </div>

      {/* 5 Statutory Sections */}
      <div className="space-y-4 text-xs sm:text-sm text-[#475569] leading-relaxed">
        {/* Section 1: Non-Government Declaration */}
        <section className="mod-card p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm sm:text-base border-l-[3px] border-[#1DB96E] pl-3">
            <ShieldAlert className="w-4 h-4 text-[#1DB96E] shrink-0" />
            <h2 className="text-[#111827]">{dp.nonGovTitle}</h2>
          </div>
          <p>{dp.nonGovP1}</p>
          <p>{dp.nonGovP2}</p>
          <p className="text-[#64748B]">{dp.nonGovP3}</p>
        </section>

        {/* Section 2 */}
        <section className="mod-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{dp.sec2Title}</h2>
          <p>{dp.sec2P1}</p>
          <p className="text-[#64748B]">{dp.sec2P2}</p>
        </section>

        {/* Section 3 */}
        <section className="mod-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{dp.sec3Title}</h2>
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border-l-4 border-[#1DB96E] text-[#111827] font-semibold text-xs sm:text-sm">
            {dp.sec3Highlight}
          </div>
          <p>{dp.sec3Sub}</p>
          <p className="text-[#64748B]">{dp.sec3P}</p>
        </section>

        {/* Section 4 */}
        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{dp.sec4Title}</h2>
          <p>{dp.sec4Text}</p>
        </section>

        {/* Section 5 */}
        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{dp.sec5Title}</h2>
          <p>{dp.sec5Text}</p>
        </section>
      </div>

      {/* Footer Navigation */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onNavigate('terms')}
          className="text-xs font-semibold text-[#475569] hover:text-[#111827] cursor-pointer transition-colors bg-white border border-slate-200 hover:border-[#1DB96E]/50 px-4 py-2 rounded-full whitespace-nowrap shrink-0"
        >
          {dp.readTerms}
        </button>

        <button
          onClick={() => onNavigate('about')}
          className="text-xs font-bold text-white bg-[#1DB96E] hover:bg-[#16A34A] cursor-pointer transition-colors px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
        >
          <span>{dp.aboutLessLegal}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
};
