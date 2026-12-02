import React, { useState, useEffect } from 'react';
import { PageRoute } from '../types';
import { AuraLegalHeader } from '../components/AuraLegalHeader';
import { adminStorage } from '../utils/adminStorage';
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
} from 'lucide-react';

interface AuraDeleteAccountPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const AuraDeleteAccountPage: React.FC<AuraDeleteAccountPageProps> = ({ onNavigate }) => {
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 space-y-7 text-white">
      <AuraLegalHeader
        activePage="aura-delete-account"
        title="Account & Data Deletion for AURA"
        subtitle="Google Play Data Safety compliant portal to permanently delete your AURA (Aug Pro : Distraction Blocker • com.aurablock) cloud account or wipe local device records."
        onNavigate={onNavigate}
      />

      {/* Option A: Online Account Deletion Request Form */}
      <section className="rounded-2xl bg-[#0D1220] border border-white/10 p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex items-start gap-3 border-b border-white/10 pb-4">
          <div className="w-10 h-10 rounded-xl bg-red-600/15 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Option A — Online Account Deletion Request Form
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Submit your registered email to request permanent deletion of your Firebase Authentication &amp; Firestore (<code className="font-mono text-stone-300">auraUserProfiles</code>) data within 7 business days.
            </p>
          </div>
        </div>

        {submittedTicket ? (
          <div className="rounded-2xl bg-[#030509] border border-emerald-500/40 p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  AURA Deletion Request Recorded
                </h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Your deletion ticket for <strong className="text-white">{submittedEmail}</strong> (<code className="font-mono text-red-300">com.aurablock</code>) has been queued for processing within <strong className="text-white">7 business days</strong>.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/15 font-mono text-xs font-bold text-[#C9A24B]">
                    {submittedTicket}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTicket}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-stone-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    {copiedTicket ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTicket ? 'Copied' : 'Copy Ticket ID'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
              <a
                href={buildMailtoHref(submittedEmail, userIdentifier, reason, submittedTicket)}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>Send Pre-filled Confirmation Email</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('app-delete-account')}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-stone-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              >
                <span>Track Ticket Status</span>
                <ArrowRight className="w-3.5 h-3.5 text-red-400 shrink-0" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block font-bold text-white">
                  Registered Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#030509] border border-white/15 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-white flex items-center justify-between">
                  <span>Firebase UID or Display Name</span>
                  <span className="text-[10px] text-stone-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={userIdentifier}
                  onChange={(e) => setUserIdentifier(e.target.value)}
                  placeholder="Optional UID or profile name"
                  className="w-full px-4 py-3 rounded-xl bg-[#030509] border border-white/15 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none focus:border-red-500 transition-colors font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-white flex items-center justify-between">
                <span>Reason / Additional Note</span>
                <span className="text-[10px] text-stone-400 font-normal">(Optional)</span>
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional note regarding your deletion request..."
                className="w-full px-4 py-3 rounded-xl bg-[#030509] border border-white/15 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none focus:border-red-500 transition-colors resize-y"
              />
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#030509] border border-white/10 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                required
                className="mt-0.5 w-4 h-4 accent-red-600 rounded cursor-pointer shrink-0"
              />
              <span className="text-xs text-stone-200 leading-relaxed font-medium">
                I understand that deleting my AURA account permanently removes my cloud profile and cannot be undone.
              </span>
            </label>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-lg shadow-red-600/20 transition-colors"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>{isSubmitting ? 'Submitting Request...' : 'Submit Deletion Request'}</span>
              </button>

              <a
                href={buildMailtoHref(email.trim(), userIdentifier.trim(), reason.trim(), null)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-stone-200 font-semibold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Mail className="w-4 h-4 text-[#C9A24B] shrink-0" />
                <span>Pre-filled Email Request</span>
              </a>
            </div>
          </form>
        )}
      </section>

      {/* Option B & Option C Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Option B: Direct Email */}
        <section className="rounded-2xl bg-[#0D1220] border border-white/10 p-5 sm:p-6 space-y-3 shadow-lg flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[#C9A24B]">
              <Mail className="w-5 h-5 shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-white">Option B — Direct Email Request</h2>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              Send an email directly from your registered Google/email address to{' '}
              <a href="mailto:support@lesscreation.com?subject=Delete%20AURA%20Account" className="text-red-400 font-mono hover:underline">
                support@lesscreation.com
              </a>{' '}
              with the subject line <strong className="text-white">“Delete AURA Account”</strong> and include your registered email or Firebase UID.
            </p>
          </div>
          <div className="pt-2">
            <a
              href="mailto:support@lesscreation.com?subject=Delete%20AURA%20Account"
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-red-400 shrink-0" />
              <span>Email support@lesscreation.com</span>
            </a>
          </div>
        </section>

        {/* Option C: In-App Local Device Reset */}
        <section className="rounded-2xl bg-[#0D1220] border border-white/10 p-5 sm:p-6 space-y-3 shadow-lg">
          <div className="flex items-center gap-2 text-emerald-400">
            <Smartphone className="w-5 h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold text-white">Option C — Immediate Local Device Reset</h2>
          </div>
          <p className="text-xs text-stone-300 leading-relaxed">
            All screen time charts, blocklists, schedules, and XP stored on your phone can be cleared immediately without waiting:
          </p>
          <div className="rounded-xl bg-[#030509] border-l-4 border-red-500 p-3.5 font-mono text-xs text-white font-bold overflow-x-auto whitespace-nowrap">
            Open AURA → Profile → Reset App Data
          </div>
          <p className="text-[11px] text-stone-400 leading-relaxed">
            Alternatively, clear AURA app storage in Android Settings or uninstall the app from your device.
          </p>
        </section>
      </div>

      {/* Exact Data Breakdown: Deleted vs Retained */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#0D1220] border border-white/10 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-red-400">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-white">
              Data Permanently Deleted (Within 7 Business Days)
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-stone-300 leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-white">Firebase Authentication Account:</strong> Your Firebase UID, registered email address, display name, and profile photo URL.
            </li>
            <li>
              <strong className="text-white">Cloud Firestore Profile (<code className="font-mono">auraUserProfiles</code>):</strong> Onboarding personalization (age group, gender, role, focus goal, consent timestamp).
            </li>
            <li>
              <strong className="text-white">Focus Room Metadata:</strong> Active room participant tags and host associations tied to your UID.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl bg-[#0D1220] border border-white/10 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#C9A24B]">
            <Clock className="w-5 h-5 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-white">
              On-Device Storage &amp; Legal Retention Notes
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-stone-300 leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-white">Local Data (Room &amp; DataStore):</strong> Screen time stats, blocked apps/sites, timers, and local JSON backups live solely on your phone and are cleared instantly via <code className="font-mono">Profile → Reset App Data</code> or uninstall.
            </li>
            <li>
              <strong className="text-white">Legal Exceptions Only:</strong> Minimal verification correspondence or fraud/compliance logs are retained only if strictly mandated by applicable law, with zero behavioral tracking.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};
