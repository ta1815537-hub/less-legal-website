import React, { useEffect } from 'react';
import { PageRoute } from '../types';
import { AuraLegalHeader } from '../components/AuraLegalHeader';
import { useLanguage } from '../context/LanguageContext';
import {
  FileCheck2,
  UserCheck,
  Award,
  Smartphone,
  Copyright,
  Mail,
  ArrowRight
} from '../components/icons/XmlIcons';

interface AuraTermsPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const AuraTermsPage: React.FC<AuraTermsPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();

  useEffect(() => {
    document.title = 'AURA Terms & Conditions (com.aurablock) — LessCreation';
  }, []);

  const sections = [
    {
      num: '1',
      title: 'Acceptance & Fair Use',
      icon: FileCheck2,
      accent: 'text-red-400',
      paragraphs: [
        'By downloading, installing, or using AURA (listed on Google Play as Aug Pro : Distraction Blocker, Package ID: com.aurablock), you agree to be bound by these Terms & Conditions and the AURA Privacy Policy.',
        'AURA is provided strictly for lawful personal productivity, digital wellbeing, screen time awareness, and focus management. You agree not to misuse Focus Rooms, attempt to reverse-engineer or tamper with app security, or interfere with cloud infrastructure.'
      ]
    },
    {
      num: '2',
      title: 'Accounts & User Responsibilities',
      icon: UserCheck,
      accent: 'text-[#C9A24B]',
      paragraphs: [
        'Many local screen-time and focus features operate without requiring an account. When you opt to sign in with Google (via Firebase Authentication) to sync onboarding preferences or join Focus Rooms, you are responsible for safeguarding access to your Google account and device.',
        'You are responsible for maintaining local JSON backups if you wish to preserve historical analytics before resetting app data or switching devices.'
      ]
    },
    {
      num: '3',
      title: 'Open Access & Voluntary Support',
      icon: Award,
      accent: 'text-emerald-400',
      paragraphs: [
        'AURA provides its digital wellbeing utilities, distraction blocking shields, focus timers, and study schedules openly and completely free of intrusive third-party advertising.',
        'Any optional or voluntary community support offerings introduced in future updates will always be clearly disclosed prior to confirmation without hidden billing or deceptive dark patterns.'
      ]
    },
    {
      num: '4',
      title: 'Device Compatibility & System Behavior',
      icon: Smartphone,
      accent: 'text-sky-400',
      paragraphs: [
        'Features such as app blocking, Reels/Shorts interception, overlay shields, and automated Do Not Disturb depend on Android operating system permissions explicitly granted by you (such as Usage Access, Accessibility Service, Display Over Other Apps, and Notification Policy access).',
        'Certain Android device manufacturers apply aggressive background battery optimization that may pause background monitors unless you exempt AURA in device battery settings. AURA is a personal productivity tool and is not designed or certified as a medical, parental-safety, or emergency alert device.'
      ]
    },
    {
      num: '5',
      title: 'Intellectual Property & Changes to Terms',
      icon: Copyright,
      accent: 'text-amber-400',
      paragraphs: [
        'All trademarks, the AURA name, emblem artwork, UI layouts, and software architecture remain the intellectual property of LessCreation.',
        'LessCreation may update app features or revise these Terms & Conditions from time to time to reflect operational, technical, or legal updates. Continued use of AURA after updated Terms are posted constitutes acceptance of the revised Terms.'
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-6 text-[#111827]">
      <AuraLegalHeader
        activePage="aura-terms"
        title={pick('Terms & Conditions for AURA', 'AURA के नियम एवं शर्तें', 'AURA-এর শর্তাবলী')}
        subtitle={pick(
          'Usage guidelines, system permission responsibilities, and developer terms governing AURA (Aug Pro : Distraction Blocker • com.aurablock).',
          'AURA (Aug Pro : Distraction Blocker • com.aurablock) के उपयोग दिशानिर्देश, सिस्टम अनुमतियाँ और डेवलपर शर्तें।',
          'AURA (Aug Pro : Distraction Blocker • com.aurablock)-এর ব্যবহারের নিয়মাবলী, সিস্টেম অনুমতি এবং ডেভেলপার শর্তাবলী।'
        )}
        onNavigate={onNavigate}
      />

      <div className="space-y-4">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <section
              key={sec.num}
              className="mod-card p-5 sm:p-7 space-y-3"
            >
              <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
                <Icon className="w-5 h-5 shrink-0 text-[#1DB96E]" />
                <h2 className="text-base sm:text-lg font-bold text-[#111827]">
                  {sec.num}. {sec.title}
                </h2>
              </div>
              <div className="space-y-2.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          );
        })}

        {/* 6. Contact & Related Policies */}
        <section className="mod-card p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
            <Mail className="w-5 h-5 text-[#1DB96E] shrink-0" />
            <h2 className="text-base sm:text-lg font-bold text-[#111827]">6. Contact &amp; Related Policies</h2>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            For questions regarding these Terms &amp; Conditions, technical behavior, or account deletion for AURA (<code className="font-mono text-[#2563EB] bg-[#E0F2FE] px-1.5 py-0.5 rounded">com.aurablock</code>), contact{' '}
            <strong className="text-[#111827]">LessCreation</strong> at{' '}
            <a href="mailto:support@lesscreation.com" className="text-[#16A34A] hover:underline font-mono font-semibold">
              support@lesscreation.com
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('aura-privacy')}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#1DB96E]/50 text-xs font-bold text-[#111827] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <span>{pick('Read Privacy Policy', 'गोपनीयता नीति पढ़ें', 'গোপনীয়তা নীতি পড়ুন')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('aura-delete-account')}
              className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-sm"
            >
              <span>{pick('Account & Data Deletion', 'खाता एवं डेटा विलोपन', 'অ্যাকাউন্ট ও ডেটা মুছুন')}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
