import React from 'react';
import { PageRoute } from '../types';
import { ArrowLeft, CreditCard, CheckCircle2, ShieldCheck, ArrowRight, Mail } from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations';

interface RefundPolicyPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const RefundPolicyPage: React.FC<RefundPolicyPageProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const rp = translations[language].refundPolicyPage;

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
          <CreditCard className="w-3.5 h-3.5 shrink-0" />
          <span>{rp.badge}</span>
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight leading-snug border-l-[3px] border-[#1DB96E] pl-3">
          {rp.title}
        </h1>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-medium">
          <span>{rp.effectiveDate}</span>
          <span>•</span>
          <span>{rp.lastUpdated}</span>
          <span>•</span>
          <span className="text-[#16A34A] font-semibold">{rp.paymentGateways}</span>
        </div>
      </div>

      {/* Important Clarification: ₹99 Payment is strictly for Less Legal Android App, NOT Website Usage */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#E8F8F0] via-white to-[#F0F9FF] border-2 border-[#1DB96E]/40 space-y-2 shadow-sm">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#16A34A]">
          <ShieldCheck className="w-5 h-5 shrink-0 text-[#1DB96E]" />
          <span>
            {isHindi
              ? 'महत्वपूर्ण स्पष्टीकरण: ₹99 भुगतान केवल Less Legal Android App के लिए है'
              : 'Important Payment Clarification: ₹99 Pass Is Strictly for the Less Legal Android App'}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-[#111827] leading-relaxed font-medium">
          {isHindi
            ? 'कृपया ध्यान दें कि ₹99 का लाइफटाइम प्रीमियम पास भुगतान केवल "Less Legal" एंड्रॉइड मोबाइल ऐप के भीतर प्रीमियम व विज्ञापन-मुक्त (Ad-Free) सुविधाओं को अनलॉक करने के लिए होता है — यह इस वेबसाइट (lesscreation.com) के उपयोग के लिए नहीं है। वेबसाइट पर उपलब्ध सभी लेख, साइबर सुरक्षा गाइड और ऑन-डिवाइस टूल्स पूरी तरह से निःशुल्क हैं।'
            : 'Please note that the ₹99 one-time Lifetime Pass payment is strictly for unlocking ad-free & premium features inside the "Less Legal" Android mobile application (synced to your registered Email / UID). It is NOT a fee for using this website (lesscreation.com) — all guides and browser utilities on the website remain completely free.'}
        </p>
      </div>

      {/* Policy Summary */}
      <div className="mod-card p-5 space-y-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#111827]">
          <ShieldCheck className="w-4 h-4 text-[#1DB96E] shrink-0" />
          <span>{rp.summaryTitle}</span>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          {rp.summaryText}
        </p>
      </div>

      {/* 5 Sections Content */}
      <div className="space-y-4 text-xs sm:text-sm text-[#475569] leading-relaxed">
        {/* Section 1 */}
        <section className="mod-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{rp.sec1Title}</h2>
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#1DB96E]/25 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#111827] text-xs sm:text-sm">{rp.plan1yTitle}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E8F8F0] border border-[#1DB96E]/30 text-[11px] font-bold text-[#16A34A] whitespace-nowrap">
                {rp.plan1yDuration}
              </span>
            </div>
            <p className="text-xs text-[#475569]">{rp.plan1yText}</p>
          </div>
        </section>

        {/* Section 2 */}
        <section className="mod-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{rp.sec2Title}</h2>
          <p>{rp.sec2Sub}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5">
              <div className="font-bold text-[#111827] text-xs sm:text-sm">{rp.cond1Title}</div>
              <p className="text-xs text-[#475569]">{rp.cond1Text}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5">
              <div className="font-bold text-[#111827] text-xs sm:text-sm">{rp.cond2Title}</div>
              <p className="text-xs text-[#475569]">{rp.cond2Text}</p>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{rp.sec3Title}</h2>
          <p>{rp.sec3P1}</p>
          <p className="text-[#64748B]">{rp.sec3P2}</p>
        </section>

        {/* Section 4 */}
        <section className="mod-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{rp.sec4Title}</h2>
          <p>{rp.sec4Sub}</p>
          <ul className="space-y-2">
            {rp.sec4Bullets.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-[#475569]">
                <CheckCircle2 className="w-4 h-4 text-[#1DB96E] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="pt-1">
            <button
              onClick={() => onNavigate('contact')}
              className="px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-sm"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{rp.sec4Button}</span>
            </button>
          </div>
        </section>

        {/* Section 5 */}
        <section className="mod-card p-5 sm:p-6 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">{rp.sec5Title}</h2>
          <p>{rp.sec5Text}</p>
        </section>
      </div>

      {/* Footer Navigation */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onNavigate('terms')}
          className="text-xs font-semibold text-[#475569] hover:text-[#111827] cursor-pointer transition-colors bg-white border border-slate-200 hover:border-[#1DB96E]/50 px-4 py-2 rounded-full whitespace-nowrap shrink-0"
        >
          {rp.readTerms}
        </button>

        <button
          onClick={() => onNavigate('contact')}
          className="text-xs font-bold text-white bg-[#1DB96E] hover:bg-[#16A34A] cursor-pointer transition-colors px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
        >
          <span>{rp.contactSupport}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
};
