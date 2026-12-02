import React, { useState, useEffect } from 'react';
import { PageRoute } from '../types';
import { SITE_CONFIG } from '../config';
import {
  Trash2,
  ShieldAlert,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  AlertTriangle,
  Clock,
  Search,
  RefreshCw,
  FileSearch,
  ShieldCheck,
  Copy,
  Check,
  AlertCircle
} from '../components/icons/XmlIcons';
import { ScrollReveal } from '../components/MotionWrappers';
import { useLanguage } from '../context/LanguageContext';
import { adminStorage, DeletionRequest } from '../utils/adminStorage';
import { sanitizeText, isRateLimited } from '../utils/security';
import { motion, AnimatePresence } from 'motion/react';

interface AppDeleteAccountPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

type DeletionAppTarget = 'less-legal' | 'aura';

export const AppDeleteAccountPage: React.FC<AppDeleteAccountPageProps> = ({ onNavigate }) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';
  const hasEmail = Boolean(SITE_CONFIG.supportEmail && SITE_CONFIG.supportEmail.trim() !== '');

  const [activeTab, setActiveTab] = useState<'submit' | 'check-status'>('submit');
  const [selectedApp, setSelectedApp] = useState<DeletionAppTarget>('less-legal');

  // Form State
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Status Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchFinished, setSearchFinished] = useState(false);
  const [deletionResults, setDeletionResults] = useState<DeletionRequest[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedAppName = selectedApp === 'aura' ? 'AURA' : 'Less Legal';
  const selectedPackageName = selectedApp === 'aura' ? 'com.aurablock' : 'com.lesslegal.app';

  // 24-Hour Rate Limiting State (scoped per app + email)
  const [rateLimitInfo, setRateLimitInfo] = useState<{ isLimited: boolean; remainingMs: number }>({
    isLimited: false,
    remainingMs: 0
  });

  useEffect(() => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setRateLimitInfo({ isLimited: false, remainingMs: 0 });
      return;
    }

    const checkLimit = () => {
      const result = adminStorage.checkDeletionRequestRateLimit(cleanEmail, selectedAppName);
      setRateLimitInfo({ isLimited: result.isLimited, remainingMs: result.remainingMs });
    };

    checkLimit();
    const interval = setInterval(checkLimit, 1000);
    return () => clearInterval(interval);
  }, [email, selectedAppName]);

  const formatCountdown = (ms: number) => {
    if (ms <= 0) return '00:00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => String(n).padStart(2, '0');
    return pick(
      `${hours}h ${pad(minutes)}m ${pad(seconds)}s`,
      `${hours} घंटे ${pad(minutes)} मिनट ${pad(seconds)} सेकंड`,
      `${hours} ঘন্টা ${pad(minutes)} মিনিট ${pad(seconds)} সেকেন্ড`
    );
  };

  const handleCopyTicket = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = sanitizeText(email).trim().toLowerCase();
    const cleanUserId = sanitizeText(userId).trim();
    const cleanReason = sanitizeText(reason).trim();

    if (!cleanEmail) return;

    const limitCheck = adminStorage.checkDeletionRequestRateLimit(cleanEmail, selectedAppName);
    if (limitCheck.isLimited) {
      setRateLimitInfo({ isLimited: true, remainingMs: limitCheck.remainingMs });
      return;
    }

    if (isRateLimited('account_delete_submit', 2000)) return;

    setIsSubmitting(true);

    try {
      const generatedId = 'DEL-' + Math.random().toString(36).substring(2, 9).toUpperCase();
      const formattedReason = cleanReason
        ? `[${selectedAppName} | ${selectedPackageName}] ${cleanReason}`
        : `[${selectedAppName} | ${selectedPackageName}]`;

      await adminStorage.addDeletionRequest({
        ticketId: generatedId,
        email: cleanEmail,
        appName: selectedAppName,
        packageName: selectedPackageName,
        userId: cleanUserId || undefined,
        reason: formattedReason
      });

      setTicketId(generatedId);
      setSearchQuery(cleanEmail);
      setIsSubmitting(false);
      setIsSubmitted(true);
    } catch (err) {
      console.error('Account deletion request error:', err);
      setIsSubmitting(false);
    }
  };

  const handleSearchStatus = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = searchQuery.trim();
    if (!clean) return;

    setIsSearching(true);
    setSearchFinished(false);
    setDeletionResults([]);

    try {
      const results = await adminStorage.getDeletionRequestsByQuery(clean);
      setDeletionResults(results);
    } catch (err) {
      console.error('Failed to search deletion status:', err);
    } finally {
      setIsSearching(false);
      setSearchFinished(true);
    }
  };

  const getStatusBadge = (status: string) => {
    const s = (status || 'PENDING').toUpperCase();
    if (s === 'COMPLETED' || s === 'RESOLVED') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{pick('Completed (Data Purged)', 'पूर्ण (डेटा हटाया गया)', 'সম্পন্ন (ডেটা মুছে ফেলা হয়েছে)')}</span>
        </span>
      );
    }
    if (s === 'PROCESSING' || s === 'IN PROGRESS') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <RefreshCw className="w-3.5 h-3.5 text-amber-600 animate-spin shrink-0" />
          <span>{pick('In Progress (Reviewing)', 'प्रक्रिया में (समीक्षा जारी)', 'প্রক্রিয়াধীন (পর্যালোচনা চলছে)')}</span>
        </span>
      );
    }
    if (s === 'REJECTED' || s === 'CANCELLED') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>{pick('Rejected', 'अस्वीकृत (Rejected)', 'প্রত্যাখ্যাত')}</span>
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0">
        <Clock className="w-3.5 h-3.5 text-[#2563EB] animate-pulse shrink-0" />
        <span>{pick('Pending Queue', 'लंबित (कतार में)', 'অপেক্ষমাণ (কিউতে আছে)')}</span>
      </span>
    );
  };

  return (
    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-7 text-[#111827]">
      {/* Header */}
      <ScrollReveal direction="up" className="text-center max-w-2xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E0F2FE] text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
          <span>{pick('Less Creation • Unified App Compliance Portal', 'Less Creation • एकीकृत ऐप अनुपालन पोर्टल', 'Less Creation • ইউনিফাইড অ্যাপ কমপ্লায়েন্স পোর্টাল')}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight leading-tight">
          {pick('Account & Data Deletion', 'खाता एवं डेटा विलोपन अनुरोध', 'অ্যাকাউন্ট ও ডেটা মুছে ফেলার অনুরোধ')}
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          {pick(
            'Users of both Less Legal and AURA (Aug Pro: Distraction Blocker) can submit and track permanent cloud account deletion requests from this unified portal.',
            'Less Legal एवं AURA (Aug Pro) दोनों ऐप्स के उपयोगकर्ता यहाँ से अपने खाते व क्लाउड रिकॉर्ड्स को स्थायी रूप से हटाने का अनुरोध भेज और ट्रैक कर सकते हैं।',
            'Less Legal এবং AURA (Aug Pro: Distraction Blocker) উভয় অ্যাপের ব্যবহারকারীরা এই পোর্টাল থেকে স্থায়ীভাবে অ্যাকাউন্ট এবং ক্লাউড ডেটা মুছে ফেলার অনুরোধ জমা ও ট্র্যাক করতে পারেন।'
          )}
        </p>
      </ScrollReveal>

      {/* Main Interactive Box */}
      <div className="mod-card p-5 sm:p-8 space-y-6">
        {/* Top Action Tabs */}
        <div className="grid grid-cols-2 rounded-xl bg-[#F8FAFC] p-1 border border-slate-200 gap-1 w-full">
          <button
            type="button"
            onClick={() => setActiveTab('submit')}
            className={`w-full min-w-0 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 text-center select-none whitespace-nowrap shrink-0 ${
              activeTab === 'submit'
                ? 'bg-[#1DB96E] text-white shadow-sm font-bold'
                : 'text-[#475569] hover:text-[#111827] font-medium'
            }`}
          >
            <ShieldAlert className={`w-4 h-4 shrink-0 ${activeTab === 'submit' ? 'text-white' : 'text-[#1DB96E]'}`} />
            <span className="text-xs sm:text-sm tracking-tight truncate font-bold">
              {pick('Request Deletion', 'विलोपन अनुरोध', 'মুছে ফেলার অনুরোধ')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('check-status');
              if (searchQuery.trim() && !searchFinished && !isSearching) {
                handleSearchStatus();
              }
            }}
            className={`w-full min-w-0 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 text-center select-none whitespace-nowrap shrink-0 ${
              activeTab === 'check-status'
                ? 'bg-[#1DB96E] text-white shadow-sm font-bold'
                : 'text-[#475569] hover:text-[#111827] font-medium'
            }`}
          >
            <FileSearch className={`w-4 h-4 shrink-0 ${activeTab === 'check-status' ? 'text-white' : 'text-[#1DB96E]'}`} />
            <span className="text-xs sm:text-sm tracking-tight truncate font-bold">
              {pick('Track Status', 'स्थिति ट्रैक करें', 'স্ট্যাটাস ট্র্যাক করুন')}
            </span>
          </button>
        </div>

        {/* TAB 1: SUBMIT DELETION FORM */}
        {activeTab === 'submit' && (
          <div className="space-y-6">
            {/* App Selector (Less Legal vs AURA) */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                {pick('1. Select Application *', '1. एप्लिकेशन चुनें (Select Application) *', '১. অ্যাপ নির্বাচন করুন (Select Application) *')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedApp('less-legal');
                    setIsSubmitted(false);
                  }}
                  className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                    selectedApp === 'less-legal'
                      ? 'bg-[#E8F8F0] border-[#1DB96E] shadow-xs'
                      : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img
                    src="/icons/less-legal-app.png"
                    alt="Less Legal"
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-bold text-[#111827] whitespace-nowrap truncate">
                      Less Legal App
                    </div>
                    <div className="text-[11px] font-mono text-[#64748B] truncate">
                      com.lesslegal.app
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      selectedApp === 'less-legal' ? 'border-[#1DB96E] bg-[#1DB96E]' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selectedApp === 'less-legal' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedApp('aura');
                    setIsSubmitted(false);
                  }}
                  className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                    selectedApp === 'aura'
                      ? 'bg-[#E8F8F0] border-[#1DB96E] shadow-xs'
                      : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img
                    src="/icons/aura-app.png"
                    alt="AURA — Aug Pro : Distraction Blocker"
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-bold text-[#111827] whitespace-nowrap truncate">
                      AURA (Aug Pro : Distraction Blocker)
                    </div>
                    <div className="text-[11px] font-mono text-[#64748B] truncate">
                      com.aurablock
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      selectedApp === 'aura' ? 'border-[#1DB96E] bg-[#1DB96E]' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selectedApp === 'aura' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#E8F8F0] text-[#1DB96E] flex items-center justify-center shrink-0 border border-[#1DB96E]/25">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#111827]">
                  {pick(
                    `${selectedAppName} — Online Account Deletion Request`,
                    `${selectedAppName} — ऑनलाइन खाता विलोपन अनुरोध`,
                    `${selectedAppName} — অনলাইন অ্যাকাউন্ট মুছে ফেলার অনুরোধ`
                  )}
                </h2>
                <p className="text-xs text-[#64748B] font-normal mt-0.5">
                  {pick(
                    `Enter your registered ${selectedAppName} (${selectedPackageName}) details to permanently purge your cloud records.`,
                    'अपना पंजीकृत विवरण दर्ज करें ताकि हमारी सुरक्षा टीम आपके क्लाउड रिकॉर्ड्स को स्थायी रूप से हटा सके।',
                    'আপনার নিবন্ধিত তথ্য দিন যাতে আমাদের নিরাপত্তা দল স্থায়ীভাবে আপনার ক্লাউড রেকর্ড মুছে ফেলতে পারে।'
                  )}
                </p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {isSubmitted ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="bg-[#E8F8F0]/60 border border-[#1DB96E]/40 rounded-2xl p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#1DB96E] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-[#111827]">
                        {pick('Deletion Request Submitted Successfully!', 'विलोपन अनुरोध सफलतापूर्वक दर्ज हुआ!', 'মুছে ফেলার অনুরোধ সফলভাবে জমা হয়েছে!')}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="font-mono font-bold text-xs bg-white text-[#111827] px-3 py-1 rounded-lg border border-slate-200">
                          {ticketId}
                        </span>
                        <span className="font-mono text-[11px] bg-[#E0F2FE] text-[#2563EB] px-2.5 py-1 rounded-lg font-semibold">
                          {selectedAppName} ({selectedPackageName})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyTicket(ticketId)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#475569] text-xs font-semibold flex items-center gap-1 hover:border-[#1DB96E]/50 cursor-pointer transition-all whitespace-nowrap shrink-0"
                        >
                          {copiedId === ticketId ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === ticketId ? pick('Copied', 'कॉपी हुआ', 'কপি হয়েছে') : pick('Copy ID', 'आईडी कॉपी करें', 'আইডি কপি করুন')}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-[#475569]">
                    {pick(
                      `Your ${selectedAppName} account deletion request for (${email}) has been registered. Your cloud profile and associated records will be permanently deleted within 7 business days.`,
                      `${selectedAppName} के लिए आपका खाता विलोपन अनुरोध (${email}) सफलतापूर्वक दर्ज कर लिया गया है। 7 व्यावसायिक दिनों के भीतर आपका खाता प्रोफ़ाइल एवं संबंधित क्लाउड रिकॉर्ड्स स्थायी रूप से हटा दिए जाएंगे।`,
                      `${selectedAppName}-এর জন্য আপনার অ্যাকাউন্ট মুছে ফেলার অনুরোধ (${email}) সফলভাবে নথিভুক্ত হয়েছে। ৭ কার্যদিবসের মধ্যে আপনার ক্লাউড প্রোফাইল ও সংশ্লিষ্ট রেকর্ড স্থায়ীভাবে মুছে ফেলা হবে।`
                    )}
                  </p>

                  <div className="text-xs font-semibold pt-3 border-t border-[#1DB96E]/20 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[#475569]">
                      <Clock className="w-4 h-4 text-[#1DB96E]" />
                      <span>{pick('Estimated Time: Within 7 business days', 'अनुमानित समय: 7 कार्य दिवसों के भीतर', 'আনুমানিক সময়: ৭ কার্যদিবসের মধ্যে')}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('check-status');
                          handleSearchStatus();
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>{pick('Check Live Status', 'लाइव स्थिति चेक करें', 'লাইভ স্ট্যাটাস দেখুন')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsSubmitted(false)}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#475569] font-semibold text-xs cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {pick('Submit Another', 'नया अनुरोध भेजें', 'নতুন অনুরোধ পাঠান')}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block font-bold text-[#111827]">
                        {pick('Registered Email Address *', 'पंजीकृत ईमेल पता *', 'নিবন্ধিত ইমেল ঠিকানা *')}
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. your.email@gmail.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-bold text-[#111827] flex items-center justify-between">
                        <span>{pick('Account UID / Name / Phone', 'यूज़र UID / डिस्प्ले नाम / फोन', 'অ্যাকাউন্ট UID / নাম / ফোন')}</span>
                        <span className="text-[10px] text-[#64748B] font-normal">({pick('Optional', 'वैकल्पिक', 'ঐচ্ছিক')})</span>
                      </label>
                      <input
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder={selectedApp === 'aura' ? 'Optional Account UID or Display Name' : 'e.g. User UID or +91...'}
                        className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#111827] flex items-center justify-between">
                      <span>{pick('Reason for Deletion', 'विलोपन का कारण', 'মুছে ফেলার কারণ')}</span>
                      <span className="text-[10px] text-[#64748B] font-normal">({pick('Optional', 'वैकल्पिक', 'ঐচ্ছিক')})</span>
                    </label>
                    <textarea
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={pick(
                        `Tell us why you wish to delete your ${selectedAppName} account...`,
                        `आप अपना ${selectedAppName} खाता क्यों हटाना चाहते हैं...`,
                        `কেন আপনি আপনার ${selectedAppName} অ্যাকাউন্ট মুছে ফেলতে চান...`
                      )}
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] transition-all resize-y"
                    />
                  </div>

                  {/* 24-Hour Rate Limit Warning */}
                  {rateLimitInfo.isLimited && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-xl bg-[#FFFBEB] border border-amber-200 text-[#111827] text-xs space-y-2"
                    >
                      <div className="flex items-center gap-2 font-bold text-amber-800">
                        <Clock className="w-4 h-4 shrink-0 animate-pulse text-amber-600" />
                        <span>
                          {pick('Request In Progress', 'अनुरोध प्रक्रियाधीन है (Request Under Review)', 'অনুরোধ প্রক্রিয়াধীন আছে')}
                        </span>
                      </div>
                      <p className="leading-relaxed text-[11px] text-amber-900/90">
                        {pick(
                          `A deletion request for ${selectedAppName} (${email}) is already queued. Please wait before submitting again:`,
                          `${selectedAppName} के लिए ईमेल (${email}) से हाल ही में एक विलोपन अनुरोध दर्ज किया जा चुका है। कृपया प्रतीक्षा करें:`,
                          `${selectedAppName}-এর জন্য (${email}) থেকে সম্প্রতি একটি অনুরোধ জমা দেওয়া হয়েছে। অনুগ্রহ করে অপেক্ষা করুন:`
                        )}
                      </p>
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-amber-200 font-mono font-bold text-xs">
                        <span className="text-[#475569]">{pick('Wait Timer:', 'प्रतीक्षा समय:', 'অপেক্ষার সময়:')}</span>
                        <span className="text-amber-700 text-xs sm:text-sm font-bold">
                          {formatCountdown(rateLimitInfo.remainingMs)}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting || rateLimitInfo.isLimited}
                      className={`px-6 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        rateLimitInfo.isLimited
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-[#1DB96E] hover:bg-[#16A34A] text-white'
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                          <span>{pick('Processing Request...', 'सहेजा जा रहा है...', 'সংরক্ষণ করা হচ্ছে...')}</span>
                        </>
                      ) : rateLimitInfo.isLimited ? (
                        <>
                          <Clock className="w-4 h-4 shrink-0" />
                          <span>
                            {pick(
                              `Please Wait (${formatCountdown(rateLimitInfo.remainingMs)})`,
                              `कृपया प्रतीक्षा करें (${formatCountdown(rateLimitInfo.remainingMs)})`,
                              `অপেক্ষা করুন (${formatCountdown(rateLimitInfo.remainingMs)})`
                            )}
                          </span>
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>
                            {pick(
                              `Submit ${selectedAppName} Deletion Request`,
                              `${selectedAppName} खाता विलोपन अनुरोध जमा करें`,
                              `${selectedAppName} অ্যাকাউন্ট মুছে ফেলার অনুরোধ দিন`
                            )}
                          </span>
                        </>
                      )}
                    </button>

                    {hasEmail && (
                      <a
                        href={`mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent(
                          `Delete ${selectedAppName} Account`
                        )}&body=${encodeURIComponent(
                          `App: ${selectedAppName} (${selectedPackageName})\nRegistered Email: ${email || ''}\nUID / Info: ${userId || ''}\nNote: ${reason || ''}`
                        )}`}
                        className="px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#111827] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
                        <span>{pick('Send via Email', 'ईमेल से भेजें', 'ইমেলের মাধ্যমে পাঠান')}</span>
                      </a>
                    )}

                    {rateLimitInfo.isLimited && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('check-status');
                          setSearchQuery(email);
                          handleSearchStatus();
                        }}
                        className="text-xs font-bold text-[#16A34A] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Search className="w-3.5 h-3.5 shrink-0" />
                        <span>{pick('Track Existing Request Status', 'मौजूदा अनुरोध की स्थिति देखें', 'বর্তমান অনুরোধের অবস্থা দেখুন')}</span>
                      </button>
                    )}
                  </div>
                </form>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* TAB 2: STATUS TRACKER */}
        {activeTab === 'check-status' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#E8F8F0] text-[#1DB96E] flex items-center justify-center shrink-0 border border-[#1DB96E]/25">
                <FileSearch className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#111827]">
                  {pick('Track Account Deletion Status', 'विलोपन अनुरोध की रियल-टाइम स्थिति ट्रैक करें', 'অ্যাকাউন্ট মুছে ফেলার রিয়েল-টাইম স্ট্যাটাস ট্র্যাক করুন')}
                </h2>
                <p className="text-xs text-[#64748B] font-normal mt-0.5">
                  {pick(
                    'Enter your registered email address or Ticket Reference ID (DEL-XXXXXXX) to fetch real-time status.',
                    'अपना पंजीकृत ईमेल आईडी या टिकट संदर्भ संख्या (DEL-XXXXXXX) दर्ज करके लाइव स्थिति जांचें।',
                    'লাইভ স্ট্যাটাস দেখতে আপনার নিবন্ধিত ইমেল বা টিকিট আইডি (DEL-XXXXXXX) লিখুন।'
                  )}
                </p>
              </div>
            </div>

            <form onSubmit={handleSearchStatus} className="space-y-3">
              <div className="space-y-1.5 text-xs sm:text-sm">
                <label className="font-bold text-[#111827]">
                  {pick('Registered Email or Ticket Reference ID', 'पंजीकृत ईमेल या टिकट आईडी', 'নিবন্ধিত ইমেল বা টিকিট আইডি')}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      required
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g. your.email@gmail.com or DEL-ABC1234"
                      className="w-full pl-10 pr-4 py-3 bg-[#F8FAFC] border border-slate-200 rounded-xl text-xs sm:text-sm text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] transition-all"
                    />
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  <button
                    type="submit"
                    disabled={isSearching}
                    className="px-7 py-3 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 whitespace-nowrap"
                  >
                    {isSearching ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                        <span>{pick('Fetching...', 'सत्यापित हो रहा है...', 'যাচাই করা হচ্ছে...')}</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 shrink-0" />
                        <span>{pick('Check Status', 'स्थिति जांचें', 'স্ট্যাটাস দেখুন')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {searchFinished && (
              <div className="space-y-4 pt-2 border-t border-slate-200">
                {deletionResults.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-center space-y-2">
                    <AlertCircle className="w-8 h-8 text-[#64748B] mx-auto" />
                    <h4 className="text-sm font-bold text-[#111827]">
                      {pick('No Deletion Records Found', 'कोई विलोपन अनुरोध नहीं मिला', 'কোনো মুছে ফেলার রেকর্ড পাওয়া যায়নি')}
                    </h4>
                    <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                      {pick(
                        `No account deletion records were found matching "${searchQuery}". Please verify your registered email or Ticket ID.`,
                        `"${searchQuery}" के लिए कोई सक्रिय विलोपन अनुरोध रिकॉर्ड नहीं मिला। कृपया अपने ईमेल या टिकट आईडी की पुष्टि करें।`,
                        `"${searchQuery}"-এর জন্য কোনো মুছে ফেলার রেকর্ড পাওয়া যায়নি। আপনার নিবন্ধিত ইমেল বা টিকিট আইডি যাচাই করুন।`
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-xs font-bold text-[#475569] flex items-center justify-between">
                      <span>
                        {pick(
                          `Found ${deletionResults.length} Deletion Record(s)`,
                          `कुल विलोपन रिकॉर्ड्स: ${deletionResults.length}`,
                          `মোট মুছে ফেলার রেকর্ড: ${deletionResults.length}`
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSearchStatus()}
                        className="text-[11px] text-[#16A34A] hover:underline flex items-center gap-1 cursor-pointer font-bold whitespace-nowrap shrink-0"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{pick('Refresh', 'रिफ्रेश करें', 'রিফ্রেশ করুন')}</span>
                      </button>
                    </div>

                    {deletionResults.map((ticket) => {
                      const statusUpper = (ticket.status || 'PENDING').toUpperCase();
                      const isComplete = statusUpper === 'COMPLETED' || statusUpper === 'RESOLVED';
                      const isProcessing = statusUpper === 'PROCESSING' || statusUpper === 'IN PROGRESS';

                      return (
                        <div
                          key={ticket.id}
                          className="p-5 sm:p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 shadow-xs space-y-4 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[#111827] bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                                  {ticket.ticketId || ticket.id}
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-[#E0F2FE] text-[#2563EB] font-mono text-[11px] font-bold">
                                  {ticket.appName || 'Less Legal'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyTicket(ticket.ticketId || ticket.id)}
                                  className="text-[#64748B] hover:text-[#111827] transition-colors cursor-pointer"
                                  title="Copy Ticket ID"
                                >
                                  {copiedId === (ticket.ticketId || ticket.id) ? (
                                    <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                              <div className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                                <Clock className="w-3 h-3" />
                                <span>{new Date(ticket.timestamp).toLocaleString()}</span>
                              </div>
                            </div>

                            <div>{getStatusBadge(ticket.status)}</div>
                          </div>

                          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
                            <div className="font-bold text-[11px] text-[#475569] flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#1DB96E]" />
                              <span>{pick('Request Status Progress', 'अनुरोध समाधान प्रगति (Status Progress)', 'অনুরোধ সমাধানের অগ্রগতি')}</span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                              <div className="space-y-1">
                                <div className="h-1.5 rounded-full bg-[#1DB96E]" />
                                <span className="text-[#16A34A] whitespace-nowrap">
                                  {pick('1. Received', '1. प्राप्त हुआ', '১. গৃহীত হয়েছে')}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    isProcessing || isComplete ? 'bg-[#1DB96E]' : 'bg-amber-400 animate-pulse'
                                  }`}
                                />
                                <span
                                  className={`${
                                    isProcessing || isComplete ? 'text-[#16A34A]' : 'text-amber-600'
                                  } whitespace-nowrap`}
                                >
                                  {pick('2. In Review', '2. समीक्षा', '২. পর্যালোচনায়')}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <div
                                  className={`h-1.5 rounded-full ${isComplete ? 'bg-[#1DB96E]' : 'bg-slate-200'}`}
                                />
                                <span className={`${isComplete ? 'text-[#16A34A]' : 'text-[#64748B]'} whitespace-nowrap`}>
                                  {pick('3. Completed', '3. विलोपन पूर्ण', '৩. সম্পন্ন')}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                            <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                              <span className="text-[#64748B] font-medium">
                                {pick('Registered Account Email:', 'पंजीकृत खाता ईमेल:', 'নিবন্ধিত অ্যাকাউন্ট ইমেল:')}
                              </span>
                              <div className="font-bold text-[#111827] break-all">{ticket.email}</div>
                            </div>

                            {ticket.userId && (
                              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                <span className="text-[#64748B] font-medium">
                                  {pick('User ID / Phone:', 'यूज़र आईडी / फोन:', 'ইউজার আইডি / ফোন:')}
                                </span>
                                <div className="font-mono font-bold text-[#111827]">{ticket.userId}</div>
                              </div>
                            )}

                            {ticket.reason && (
                              <div className="sm:col-span-2 p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                                <span className="text-[#64748B] font-medium">
                                  {pick('Request Details:', 'अनुरोध विवरण:', 'অনুরোধের বিবরণ:')}
                                </span>
                                <div className="text-[#475569] italic">{ticket.reason}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* In-App Instant Deletion Flow */}
      <div className="mod-card p-5 sm:p-6 space-y-3 text-xs sm:text-sm text-[#475569]">
        <div className="font-bold text-sm sm:text-base text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">
          {pick(
            `In-App Instant Data Deletion — ${selectedAppName}`,
            `${selectedAppName} ऐप में तुरंत डेटा/खाता हटाएं`,
            `${selectedAppName} অ্যাপে তাৎক্ষণিক ডেটা/অ্যাকাউন্ট মুছুন`
          )}
        </div>
        <p className="leading-relaxed">
          {selectedApp === 'aura'
            ? pick(
                'If AURA is installed on your phone, you can wipe all local screen-time records and blocklists immediately:',
                'यदि आपके फोन में AURA इंस्टॉल है, तो आप सीधे ऐप के भीतर स्थानीय स्क्रीन-टाइम डेटा और ब्लॉकलिस्ट तुरंत साफ़ कर सकते हैं:',
                'আপনার ফোনে AURA ইনস্টল থাকলে অ্যাপের ভেতর থেকেই সমস্ত লোকাল স্ক্রিন-টাইম ডেটা ও ব্লকলিস্ট সাথে সাথে মুছে ফেলতে পারেন:'
              )
            : pick(
                'If you have the Less Legal app installed on your phone, you can initiate deletion directly in app settings:',
                'यदि आपके फोन में Less Legal ऐप इंस्टॉल है, तो आप सीधे ऐप की सेटिंग्स से अपना खाता हटा सकते हैं:',
                'আপনার ফোনে Less Legal অ্যাপ ইনস্টল থাকলে সরাসরি অ্যাপ সেটিংস থেকে আপনার অ্যাকাউন্ট মুছে ফেলতে পারেন:'
              )}
        </p>
        <div className="bg-[#F8FAFC] p-4 rounded-xl font-mono text-xs text-[#111827] font-bold flex items-center gap-2 overflow-x-auto border border-slate-200 border-l-4 border-l-[#1DB96E]">
          <span className="text-[#1DB96E]">▶</span>
          <span className="whitespace-nowrap">
            {selectedApp === 'aura'
              ? 'Open AURA → Profile → Reset App Data'
              : pick(
                  'Open Less Legal → Settings → Account → Delete Account & Data',
                  'Less Legal खोलें → सेटिंग्स (Settings) → खाता (Account) → खाता एवं डेटा डिलीट करें',
                  'Less Legal খুলুন → সেটিংস (Settings) → অ্যাকাউন্ট (Account) → অ্যাকাউন্ট ও ডেটা মুছুন'
                )}
          </span>
        </div>
      </div>

      {/* Explanatory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
        <div className="mod-card p-5 sm:p-6 space-y-3">
          <h3 className="text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">
            {pick(
              'Cloud Data Permanently Deleted (Within 7 Business Days)',
              'कौन सा क्लाउड डेटा डिलीट होगा (7 कार्य दिवस)',
              'কোন ক্লাউড ডেটা স্থায়ীভাবে মুছে ফেলা হবে (৭ কার্যদিবস)'
            )}
          </h3>
          <ul className="space-y-2.5 text-[#475569] list-disc pl-5 leading-relaxed">
            <li>
              <strong className="text-[#111827]">{pick('Account Profile:', 'खाता प्रोफ़ाइल:', 'অ্যাকাউন্ট প্রোফাইল:')}</strong>{' '}
              {pick(
                'Registered email, display name, photo URL, and Account UID.',
                'आपका नाम, ईमेल पता, प्रोफ़ाइल फ़ोटो और खाता UID।',
                'আপনার নাম, নিবন্ধিত ইমেল, প্রোফাইল ছবি এবং অ্যাকাউন্ট UID।'
              )}
            </li>
            <li>
              <strong className="text-[#111827]">
                {selectedApp === 'aura'
                  ? 'AURA Cloud Profile:'
                  : pick('Less Legal Cloud Records:', 'क्लाउड केस रिकॉर्ड्स:', 'ক্লাউড কেস রেকর্ডস:')}
              </strong>{' '}
              {selectedApp === 'aura'
                ? 'Onboarding preferences, focus goal, consent timestamp, and active Focus Room tags.'
                : pick(
                    'Cloud-synced Case Diary entries, notes, and ad-free pass mapping.',
                    'क्लाउड-सिंक किए गए केस डायरी रिकॉर्ड्स, नोट्स और पास स्थिति।',
                    'ক্লাউড-সিঙ্ক করা কেস ডায়েরি রেকর্ড, নোট ও পাস স্ট্যাটাস।'
                  )}
            </li>
          </ul>
        </div>

        <div className="mod-card p-5 sm:p-6 space-y-3">
          <h3 className="text-base font-bold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">
            {pick('On-Device Storage & Backups', 'लोकल स्टोरेज एवं बैकअप', 'লোকাল স্টোরেজ এবং ব্যাকআপ')}
          </h3>
          <ul className="space-y-2.5 text-[#475569] list-disc pl-5 leading-relaxed">
            <li>
              <strong className="text-[#111827]">{pick('On-Device Data:', 'लोकल डेटा:', 'লোকাল ডেটা:')}</strong>{' '}
              {selectedApp === 'aura'
                ? 'Screen time charts, blocklists, schedules, XP, and JSON backups stay solely on your device and are erased via Profile → Reset App Data or uninstall.'
                : pick(
                    'Local PDFs and files are cleared when uninstalling Less Legal or clearing Android app storage.',
                    'लोकल PDF व फाइलें ऐप स्टोरेज साफ़ करने या अनइंस्टॉल करने पर स्वतः हट जाती हैं।',
                    'অ্যাপ আনইনস্টল করলে বা Android অ্যাপ স্টোরেজ পরিষ্কার করলে লোকাল PDF এবং ফাইল মুছে যায়।'
                  )}
            </li>
            <li>
              <strong className="text-[#111827]">{pick('Dedicated AURA Deletion Page:', 'AURA विलोपन पेज:', 'AURA অ্যাকাউন্ট মুছে ফেলার পাতা:')}</strong>{' '}
              <button
                type="button"
                onClick={() => onNavigate('aura-delete-account')}
                className="text-[#16A34A] hover:underline font-mono font-semibold cursor-pointer"
              >
                /aura/delete-account
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Links */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('app-privacy')}
            className="text-[#475569] hover:text-[#111827] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{pick('Less Legal Privacy Policy', 'Less Legal गोपनीयता नीति', 'Less Legal গোপনীয়তা নীতি')}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#1DB96E]" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('aura-privacy')}
            className="text-[#475569] hover:text-[#111827] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{pick('AURA Privacy Policy', 'AURA गोपनीयता नीति', 'AURA গোপনীয়তা নীতি')}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#1DB96E]" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('privacy')}
          className="text-[#64748B] hover:text-[#111827] cursor-pointer whitespace-nowrap shrink-0"
        >
          {pick('Website Privacy Policy', 'वेबसाइट गोपनीयता नीति', 'ওয়েবসাইট গোপনীয়তা নীতি')}
        </button>
      </div>
    </div>
  );
};
