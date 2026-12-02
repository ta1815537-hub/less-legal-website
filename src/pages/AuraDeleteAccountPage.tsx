import React, { useState, useEffect } from 'react';
import { PageRoute } from '../types';
import { AuraLegalHeader } from '../components/AuraLegalHeader';
import { adminStorage } from '../utils/adminStorage';
import { useLanguage } from '../context/LanguageContext';
import { sanitizeText } from '../utils/security';
import {
  Trash2,
  Mail,
  Smartphone,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Send,
  AlertTriangle,
  Copy,
  Check,
  ArrowRight
} from '../components/icons/XmlIcons';

interface AuraDeleteAccountPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const AuraDeleteAccountPage: React.FC<AuraDeleteAccountPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();

  useEffect(() => {
    document.title = 'AURA Account & Data Deletion (com.aurablock) — LessCreation';
  }, []);

  const [email, setEmail] = useState('');
  const [userIdentifier, setUserIdentifier] = useState('');
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedTicket, setCopiedTicket] = useState(false);

  const buildMailtoHref = (targetEmail: string, uidOrName: string, note: string, ticket?: string | null) => {
    const subject = 'Delete AURA Account';
    const lines = [
      'App: AURA (Aug Pro : Distraction Blocker)',
      'Package ID: com.aurablock',
      `Registered Email: ${targetEmail || '[Enter your registered email]'}`,
      uidOrName ? `Firebase UID / Display Name: ${uidOrName}` : null,
      ticket ? `Web Reference Ticket: ${ticket}` : null,
      note ? `Reason / Notes: ${note}` : null,
      '',
      'Confirmation: I understand that deleting my AURA account permanently removes my cloud profile and cannot be undone.'
    ].filter(Boolean);
    return `mailto:support@lesscreation.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = sanitizeText(email).trim().toLowerCase();
    const cleanUid = sanitizeText(userIdentifier).trim();
    const cleanReason = sanitizeText(reason).trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid registered email address.');
      return;
    }

    if (!confirmed) {
      setErrorMsg('Please check the confirmation box before submitting.');
      return;
    }

    const rateLimit = adminStorage.checkDeletionRequestRateLimit(cleanEmail, 'AURA');
    if (rateLimit.isLimited) {
      setErrorMsg(
        `A deletion request for AURA (${cleanEmail}) was recently submitted and is already queued for processing.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const generatedTicket = 'DEL-' + Math.random().toString(36).substring(2, 9).toUpperCase();
      await adminStorage.addDeletionRequest({
        ticketId: generatedTicket,
        email: cleanEmail,
        appName: 'AURA',
        packageName: 'com.aurablock',
        userId: cleanUid || undefined,
        reason: cleanReason ? `[AURA | com.aurablock] ${cleanReason}` : '[AURA | com.aurablock] Permanent account deletion requested'
      });
      setSubmittedEmail(cleanEmail);
      setSubmittedTicket(generatedTicket);
    } catch {
      setErrorMsg('Unable to save online ticket right now. Please use the pre-filled email button below.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyTicket = () => {
    if (!submittedTicket) return;
    navigator.clipboard.writeText(submittedTicket);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-6 text-[#111827]">
      <AuraLegalHeader
        activePage="aura-delete-account"
        title={pick('Account & Data Deletion for AURA', 'AURA के लिए खाता एवं डेटा विलोपन', 'AURA-এর অ্যাকাউন্ট ও ডেটা মুছে ফেলা')}
        subtitle={pick(
          'Google Play Data Safety compliant portal to permanently delete your AURA (Aug Pro : Distraction Blocker • com.aurablock) cloud account or wipe local device records.',
          'अपने AURA (Aug Pro : Distraction Blocker • com.aurablock) क्लाउड खाते या लोकल डिवाइस डेटा को स्थायी रूप से हटाने के लिए Google Play डेटा सुरक्षा पोर्टल।',
          'আপনার AURA (Aug Pro : Distraction Blocker • com.aurablock) ক্লাউড অ্যাকাউন্ট বা স্থানীয় ডিভাইস ডেটা স্থায়ীভাবে মুছে ফেলার জন্য Google Play ডেটা সুরক্ষা পোর্টাল।'
        )}
        onNavigate={onNavigate}
      />

      {/* Option A: Online Account Deletion Request Form */}
      <section className="mod-card p-5 sm:p-7 space-y-5">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-4">
          <div className="w-10 h-10 rounded-xl bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#1DB96E] flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#111827]">
              Option A — Online Account Deletion Request Form
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Submit your registered email to request permanent deletion of your Firebase Authentication &amp; Firestore (<code className="font-mono text-[#2563EB]">auraUserProfiles</code>) data within 7 business days.
            </p>
          </div>
        </div>

        {submittedTicket ? (
          <div className="rounded-2xl bg-[#E8F8F0]/60 border border-[#1DB96E]/40 p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-[#1DB96E] text-white flex items-center justify-center shrink-0 shadow-sm">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-base font-bold text-[#111827]">
                  AURA Deletion Request Recorded
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Your deletion ticket for <strong className="text-[#111827]">{submittedEmail}</strong> (<code className="font-mono text-[#2563EB] bg-[#E0F2FE] px-1.5 py-0.5 rounded">com.aurablock</code>) has been queued for processing within <strong className="text-[#111827]">7 business days</strong>.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 font-mono text-xs font-bold text-[#111827]">
                    {submittedTicket}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTicket}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-[#475569] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedTicket ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTicket ? 'Copied' : 'Copy Ticket ID'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1DB96E]/20 flex flex-wrap items-center gap-3">
              <a
                href={buildMailtoHref(submittedEmail, userIdentifier, reason, submittedTicket)}
                className="px-4 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-sm"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>Send Pre-filled Confirmation Email</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('app-delete-account')}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#111827] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <span>Track Ticket Status</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block font-bold text-[#111827]">
                  Registered Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-[#111827] flex items-center justify-between">
                  <span>Firebase UID or Display Name</span>
                  <span className="text-[10px] text-[#64748B] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={userIdentifier}
                  onChange={(e) => setUserIdentifier(e.target.value)}
                  placeholder="Optional UID or profile name"
                  className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] transition-colors font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-[#111827] flex items-center justify-between">
                <span>Reason / Additional Note</span>
                <span className="text-[10px] text-[#64748B] font-normal">(Optional)</span>
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional note regarding your deletion request..."
                className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] transition-colors resize-y"
              />
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                required
                className="mt-0.5 w-4 h-4 accent-[#1DB96E] rounded cursor-pointer shrink-0"
              />
              <span className="text-xs text-[#475569] leading-relaxed font-medium">
                I understand that deleting my AURA account permanently removes my cloud profile and cannot be undone.
              </span>
            </label>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] disabled:opacity-50 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-sm transition-colors"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>
                  {isSubmitting
                    ? pick('Submitting Request...', 'अनुरोध भेजा जा रहा है...', 'অনুরোধ জমা হচ্ছে...')
                    : pick('Submit Deletion Request', 'विलोपन अनुरोध जमा करें', 'অ্যাকাউন্ট মুছে ফেলার অনুরোধ জমা দিন')}
                </span>
              </button>

              <a
                href={buildMailtoHref(email.trim(), userIdentifier.trim(), reason.trim(), null)}
                className="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#111827] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <Mail className="w-4 h-4 text-[#1DB96E] shrink-0" />
                <span>Pre-filled Email Request</span>
              </a>
            </div>
          </form>
        )}
      </section>

      {/* Option B & Option C Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Option B: Direct Email */}
        <section className="mod-card p-5 sm:p-6 space-y-3 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 border-l-[3px] border-[#1DB96E] pl-3">
              <Mail className="w-5 h-5 text-[#1DB96E] shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-[#111827]">Option B — Direct Email Request</h2>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Send an email directly from your registered Google/email address to{' '}
              <a href="mailto:support@lesscreation.com?subject=Delete%20AURA%20Account" className="text-[#16A34A] font-mono font-semibold hover:underline">
                support@lesscreation.com
              </a>{' '}
              with the subject line <strong className="text-[#111827]">“Delete AURA Account”</strong> and include your registered email or Firebase UID.
            </p>
          </div>
          <div className="pt-2">
            <a
              href="mailto:support@lesscreation.com?subject=Delete%20AURA%20Account"
              className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#E8F8F0] border border-slate-200 hover:border-[#1DB96E]/50 text-xs font-bold text-[#111827] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
              <span>Email support@lesscreation.com</span>
            </a>
          </div>
        </section>

        {/* Option C: In-App Local Device Reset */}
        <section className="mod-card p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 border-l-[3px] border-[#1DB96E] pl-3">
            <Smartphone className="w-5 h-5 text-[#1DB96E] shrink-0" />
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">Option C — Immediate Local Device Reset</h2>
          </div>
          <p className="text-xs text-[#475569] leading-relaxed">
            All screen time charts, blocklists, schedules, and XP stored on your phone can be cleared immediately without waiting:
          </p>
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 border-l-4 border-l-[#1DB96E] p-3.5 font-mono text-xs text-[#111827] font-bold overflow-x-auto whitespace-nowrap">
            Open AURA → Profile → Reset App Data
          </div>
          <p className="text-[11px] text-[#64748B] leading-relaxed">
            Alternatively, clear AURA app storage in Android Settings or uninstall the app from your device.
          </p>
        </section>
      </div>

      {/* Exact Data Breakdown: Deleted vs Retained */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="mod-card p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 border-l-[3px] border-[#1DB96E] pl-3">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-[#111827]">
              Data Permanently Deleted (Within 7 Business Days)
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-[#475569] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#111827]">Firebase Authentication Account:</strong> Your Firebase UID, registered email address, display name, and profile photo URL.
            </li>
            <li>
              <strong className="text-[#111827]">Cloud Firestore Profile (<code className="font-mono text-[#2563EB]">auraUserProfiles</code>):</strong> Onboarding personalization (age group, gender, role, focus goal, consent timestamp).
            </li>
            <li>
              <strong className="text-[#111827]">Focus Room Metadata:</strong> Active room participant tags and host associations tied to your UID.
            </li>
          </ul>
        </div>

        <div className="mod-card p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 border-l-[3px] border-[#1DB96E] pl-3">
            <Clock className="w-5 h-5 text-[#1DB96E] shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-[#111827]">
              On-Device Storage &amp; Legal Retention Notes
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-[#475569] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#111827]">Local Data (Room &amp; DataStore):</strong> Screen time stats, blocked apps/sites, timers, and local JSON backups live solely on your phone and are cleared instantly via <code className="font-mono text-[#111827] bg-slate-100 px-1 rounded">Profile → Reset App Data</code> or uninstall.
            </li>
            <li>
              <strong className="text-[#111827]">Legal Exceptions Only:</strong> Minimal verification correspondence or fraud/compliance logs are retained only if strictly mandated by applicable law, with zero behavioral tracking.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};
