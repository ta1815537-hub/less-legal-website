import React, { useEffect } from 'react';
import { PageRoute } from '../types';
import { AuraLegalHeader } from '../components/AuraLegalHeader';
import { useLanguage } from '../context/LanguageContext';
import {
  ShieldAlert,
  Smartphone,
  Cloud,
  Lock,
  Ban,
  ShieldCheck,
  Users,
  Mail,
  CheckCircle2,
  Database,
  ArrowRight
} from '../components/icons/XmlIcons';

interface AuraPrivacyPolicyPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const AuraPrivacyPolicyPage: React.FC<AuraPrivacyPolicyPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();

  useEffect(() => {
    document.title = 'AURA Privacy Policy (com.aurablock) — LessCreation';
  }, []);

  const permissions = [
    {
      code: 'BIND_ACCESSIBILITY_SERVICE',
      title: 'Accessibility Service (Distraction & Reels/Shorts Shield)',
      desc: 'Used strictly on-device to detect when a blocked app, short-form video feed (such as Reels or Shorts), or restricted website URL is opened in the foreground so AURA can display your focus shield immediately.'
    },
    {
      code: 'PACKAGE_USAGE_STATS',
      title: 'Usage Access (Screen Time & Daily App Limits)',
      desc: 'Used strictly on-device to compute daily screen time statistics, app usage charts, launch counts, and enforce user-configured daily usage timers.'
    },
    {
      code: 'SYSTEM_ALERT_WINDOW',
      title: 'Display Over Other Apps (Blocking Overlays)',
      desc: 'Allows AURA to render distraction-blocking shields, mindful pause prompts, and active focus lock screens over restricted apps.'
    },
    {
      code: 'FOREGROUND_SERVICE_DATA_SYNC',
      title: 'Foreground Service (Continuous Timer & Shield Stability)',
      desc: 'Keeps active Focus Timers, blocking monitors, and live Focus Room countdowns running reliably without sudden OS termination.'
    },
    {
      code: 'BIND_NOTIFICATION_LISTENER_SERVICE & ACCESS_NOTIFICATION_POLICY',
      title: 'Notification & Do Not Disturb Control',
      desc: 'Temporarily silences distracting alerts and toggles Do Not Disturb mode strictly during scheduled Focus or Study sessions.'
    },
    {
      code: 'POST_NOTIFICATIONS & RECEIVE_BOOT_COMPLETED',
      title: 'Study Alarms, Reminders & Reboot Recovery',
      desc: 'Delivers your scheduled study alarms and focus reminders, and restores active focus schedules automatically after your device restarts.'
    },
    {
      code: 'Android Photo Picker (Scoped Media)',
      title: 'Scoped Profile Image Selection',
      desc: 'Uses the system Android Photo Picker so you can select an avatar or focus image without granting broad storage or gallery access.'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-6 text-[#111827]">
      <AuraLegalHeader
        activePage="aura-privacy"
        title={pick('Privacy Policy for AURA', 'AURA के लिए गोपनीयता नीति', 'AURA-এর গোপনীয়তা নীতি')}
        subtitle={pick(
          'Google Play Data Safety & Accessibility disclosure for AURA (Aug Pro : Distraction Blocker • com.aurablock), developed by LessCreation.',
          'LessCreation द्वारा विकसित AURA (Aug Pro : Distraction Blocker • com.aurablock) के लिए Google Play डेटा सुरक्षा और एक्सेसिबिलिटी प्रकटीकरण।',
          'LessCreation দ্বারা নির্মিত AURA (Aug Pro : Distraction Blocker • com.aurablock)-এর জন্য Google Play ডেটা সুরক্ষা ও অ্যাক্সেসিবিলিটি বিবরণ।'
        )}
        onNavigate={onNavigate}
      />

      {/* 1. Overview */}
      <section className="mod-card p-5 sm:p-7 space-y-3">
        <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
          <ShieldCheck className="w-5 h-5 text-[#1DB96E] shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-[#111827]">1. Overview</h2>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          <strong className="text-[#111827]">AURA</strong> (published on Google Play as <strong className="text-[#111827]">Aug Pro : Distraction Blocker</strong>, Package ID:{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#E0F2FE] font-mono text-[#2563EB] font-semibold">com.aurablock</code>) is a
          personal digital wellbeing, screen time tracking, focus timer, and distraction-blocking Android application developed by{' '}
          <strong className="text-[#111827]">LessCreation</strong>.
        </p>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          AURA is engineered with an on-device privacy architecture: the vast majority of your usage telemetry, blocking rules, and focus
          history remain strictly on your personal Android device and are never monetized.
        </p>
      </section>

      {/* 2. Data Stored Strictly On Your Device */}
      <section className="mod-card p-5 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
          <Smartphone className="w-5 h-5 text-[#1DB96E] shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-[#111827]">2. Data Stored Strictly On Your Device</h2>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          The following records are stored locally on your device using Android <strong className="text-[#111827]">Room Database</strong> and{' '}
          <strong className="text-[#111827]">Jetpack DataStore</strong>, and are <strong className="text-[#111827]">never sold or shared</strong> with advertisers or data brokers:
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[#475569]">
          {[
            'Daily screen time statistics & hourly usage charts',
            'Blocked apps lists & custom app schedules',
            'Blocked website domains & short-form video filters',
            'Daily app time limits & mindful cooldown counters',
            'Focus timer sessions, study schedules & alarms',
            'XP, streak milestones, level progress & local JSON backups'
          ].map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3"
            >
              <CheckCircle2 className="w-4 h-4 text-[#1DB96E] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Data We Collect & Sync Securely */}
      <section className="mod-card p-5 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
          <Cloud className="w-5 h-5 text-[#2563EB] shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-[#111827]">
            3. Data We Collect &amp; Sync Securely (Encrypted in Transit via HTTPS)
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          When you sign in or participate in cloud-enabled features, only minimal necessary data is transmitted over encrypted HTTPS/TLS connections:
        </p>

        <div className="space-y-3">
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 space-y-1.5">
            <h3 className="text-xs sm:text-sm font-bold text-[#111827] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#1DB96E] shrink-0" />
              <span>Account Information (Firebase Authentication &amp; Google Sign-In)</span>
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              Firebase User ID (UID), display name, email address, and profile photo URL are collected solely for authentication, account recovery,
              and identity verification.
            </p>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 space-y-1.5">
            <h3 className="text-xs sm:text-sm font-bold text-[#111827]">
              Onboarding Personalization (Optional — Firestore <code className="font-mono text-[#2563EB] bg-[#E0F2FE] px-1.5 py-0.5 rounded">auraUserProfiles</code>)
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              If voluntarily completed, your selected gender, age group, role category (e.g., student or professional), primary focus goal,
              installed app version, and consent confirmation timestamp are saved in Cloud Firestore (<code className="font-mono text-[#111827]">auraUserProfiles</code>)
              linked to your authenticated UID.
            </p>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 space-y-1.5">
            <h3 className="text-xs sm:text-sm font-bold text-[#111827]">Focus Rooms &amp; Collaborative Sessions</h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              When creating or joining a shared Focus Room, AURA temporarily syncs the Room ID/code, selected room theme/label, session duration,
              host UID, and active participant display names/status only while participating in that session.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Android Permissions & Prominent Disclosures */}
      <section className="mod-card p-5 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-[#111827]">
            4. Android Permissions &amp; Prominent Accessibility Disclosure
          </h2>
        </div>

        {/* Prominent Accessibility Guarantee */}
        <div className="rounded-2xl bg-[#FEF2F2] border-2 border-red-200 p-4 sm:p-5 space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-red-700">
            Prominent Google Play Accessibility &amp; Privacy Guarantee
          </div>
          <p className="text-xs sm:text-sm font-bold text-[#111827] leading-relaxed">
            “AURA never reads, records, logs, stores, or transmits passwords, banking credentials, private messages, or personal keystrokes.”
          </p>
          <p className="text-xs text-[#475569] leading-relaxed">
            Accessibility and Usage Stats data are processed instantaneously in-memory on your Android device strictly to identify blocked apps,
            Reels/Shorts views, and blocked website URLs according to rules you configure.
          </p>
        </div>

        <div className="space-y-2.5">
          {permissions.map((perm) => (
            <div key={perm.code} className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-[#111827]">{perm.title}</span>
                <code className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] font-semibold">
                  {perm.code}
                </code>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">{perm.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Zero Ads & No AD_ID */}
      <section className="mod-card p-5 sm:p-7 space-y-3">
        <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
          <Ban className="w-5 h-5 text-[#16A34A] shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-[#111827]">5. Zero Ads &amp; No Advertising Identifiers (No AD_ID)</h2>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          AURA is <strong className="text-[#111827]">100% ad-free</strong>. We do not embed third-party ad SDKs, do not collect or access the Google Advertising ID
          (<code className="font-mono text-[#111827] bg-slate-100 px-1.5 py-0.5 rounded">AD_ID</code>), and never sell, rent, or broker personal or behavioral data.
        </p>
      </section>

      {/* 6. Security, Retention & Deletion */}
      <section className="mod-card p-5 sm:p-7 space-y-3">
        <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
          <Lock className="w-5 h-5 text-[#1DB96E] shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-[#111827]">6. Data Security, Retention &amp; Deletion (7 Business Days)</h2>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          Cloud profile data is protected in transit using HTTPS/TLS encryption and isolated in Cloud Firestore using Firebase Authentication
          user-scoped rules. You may wipe all device-local records immediately inside the app via{' '}
          <strong className="text-[#111827]">Profile → Reset App Data</strong> or request complete permanent deletion of your Firebase Auth &amp;
          Firestore cloud profile anytime. Verified deletion requests are processed and permanently erased within{' '}
          <strong className="text-[#111827]">7 business days</strong>.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onNavigate('aura-delete-account')}
            className="px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-sm"
          >
            <span>{pick('Open AURA Account & Data Deletion Portal', 'AURA खाता एवं डेटा विलोपन पोर्टल खोलें', 'AURA অ্যাকাউন্ট ও ডেটা মুছে ফেলার পোর্টাল খুলুন')}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </section>

      {/* 7. Children's Privacy */}
      <section className="mod-card p-5 sm:p-7 space-y-3">
        <div className="flex items-center gap-2.5 border-l-[3px] border-[#1DB96E] pl-3">
          <Users className="w-5 h-5 text-amber-600 shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-[#111827]">7. Children&apos;s Privacy (Under Age 13)</h2>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          AURA is not intended for children under the age of 13 (or the equivalent minimum digital consent age in your jurisdiction). We do not
          knowingly collect personal information from children under 13. If you believe a child has created a cloud profile, please contact{' '}
          <a href="mailto:support@lesscreation.com" className="text-[#16A34A] hover:underline font-mono font-semibold">
            support@lesscreation.com
          </a>{' '}
          and we will remove it promptly.
        </p>
      </section>

      {/* 8. Contact */}
      <section className="mod-card p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
            <Mail className="w-4 h-4 text-[#1DB96E] shrink-0" />
            <span>8. Developer &amp; Privacy Contact</span>
          </div>
          <p className="text-xs text-[#64748B]">
            Developer: LessCreation • App: AURA (Aug Pro : Distraction Blocker) • Package: com.aurablock
          </p>
        </div>
        <a
          href="mailto:support@lesscreation.com?subject=AURA%20Privacy%20Inquiry"
          className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#E8F8F0] border border-slate-200 hover:border-[#1DB96E]/50 text-xs font-mono font-bold text-[#16A34A] whitespace-nowrap shrink-0 transition-colors"
        >
          support@lesscreation.com
        </a>
      </section>
    </div>
  );
};
