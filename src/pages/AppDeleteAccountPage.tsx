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
} from 'lucide-react';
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
  const { language } = useLanguage();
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
    if (isHindi) {
      return `${hours} घंटे ${pad(minutes)} मिनट ${pad(seconds)} सेकंड`;
    }
    return `${hours}h ${pad(minutes)}m ${pad(seconds)}s`;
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
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/50 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{isHindi ? 'पूर्ण (डेटा हटाया गया)' : 'Completed (Data Purged)'}</span>
        </span>
      );
    }
    if (s === 'PROCESSING' || s === 'IN PROGRESS') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-950/50 text-amber-300 border border-amber-500/40 flex items-center gap-1.5 whitespace-nowrap">
          <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin shrink-0" />
          <span>{isHindi ? 'प्रक्रिया में (समीक्षा जारी)' : 'In Progress (Reviewing)'}</span>
        </span>
      );
    }
    if (s === 'REJECTED' || s === 'CANCELLED') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-950/50 text-rose-300 border border-rose-500/40 flex items-center gap-1.5 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          <span>{isHindi ? 'अस्वीकृत (Rejected)' : 'Rejected'}</span>
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-stone-200 border border-white/15 flex items-center gap-1.5 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-red-400 animate-pulse shrink-0" />
        <span>{isHindi ? 'लंबित (कतार में)' : 'Pending Queue'}</span>
      </span>
    );
  };

  return (
    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 space-y-8 text-white">
      {/* Header */}
      <ScrollReveal direction="up" className="text-center max-w-2xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-[11px] font-mono font-bold uppercase tracking-wider text-red-300">
          <span>Less Creation • Unified App Compliance Portal</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
          {isHindi ? 'खाता एवं डेटा विलोपन अनुरोध' : 'Account & Data Deletion'}
        </h1>
        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
          {isHindi
            ? 'Less Legal एवं AURA (Aug Pro) दोनों ऐप्स के उपयोगकर्ता यहाँ से अपने खाते व क्लाउड रिकॉर्ड्स को स्थायी रूप से हटाने का अनुरोध भेज और ट्रैक कर सकते हैं।'
            : 'Users of both Less Legal and AURA (Aug Pro: Distraction Blocker) can submit and track permanent cloud account deletion requests from this unified portal.'}
        </p>
      </ScrollReveal>

      {/* Main Interactive Box */}
      <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-[#0D1220] border border-white/10 shadow-2xl space-y-6">
        {/* Top Action Tabs */}
        <div className="grid grid-cols-2 rounded-xl bg-[#030509] p-1 border border-white/10 gap-1 w-full">
          <button
            type="button"
            onClick={() => setActiveTab('submit')}
            className={`w-full min-w-0 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 text-center select-none whitespace-nowrap ${
              activeTab === 'submit'
                ? 'bg-red-600 text-white shadow-md font-bold'
                : 'text-stone-300 hover:text-white font-medium'
            }`}
          >
            <ShieldAlert className={`w-4 h-4 shrink-0 ${activeTab === 'submit' ? 'text-white' : 'text-red-400'}`} />
            <span className="text-xs sm:text-sm tracking-tight truncate font-bold">
              {isHindi ? 'विलोपन अनुरोध' : 'Request Deletion'}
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
            className={`w-full min-w-0 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2 text-center select-none whitespace-nowrap ${
              activeTab === 'check-status'
                ? 'bg-red-600 text-white shadow-md font-bold'
                : 'text-stone-300 hover:text-white font-medium'
            }`}
          >
            <FileSearch className={`w-4 h-4 shrink-0 ${activeTab === 'check-status' ? 'text-white' : 'text-red-400'}`} />
            <span className="text-xs sm:text-sm tracking-tight truncate font-bold">
              {isHindi ? 'स्थिति ट्रैक करें' : 'Track Status'}
            </span>
          </button>
        </div>

        {/* TAB 1: SUBMIT DELETION FORM */}
        {activeTab === 'submit' && (
          <div className="space-y-6">
            {/* App Selector (Less Legal vs AURA) */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                {isHindi ? '1. एप्लिकेशन चुनें (Select Application) *' : '1. Select Application *'}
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
                      ? 'bg-red-600/15 border-red-500 shadow-md shadow-red-600/10'
                      : 'bg-[#030509] border-white/10 hover:border-white/25'
                  }`}
                >
                  <img
                    src="/app_logo_512x512-3.png"
                    alt="Less Legal"
                    className="w-10 h-10 rounded-xl object-cover border border-white/15 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-bold text-white whitespace-nowrap truncate">
                      Less Legal App
                    </div>
                    <div className="text-[11px] font-mono text-stone-400 truncate">
                      com.lesslegal.app
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      selectedApp === 'less-legal' ? 'border-red-400 bg-red-600' : 'border-stone-600'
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
                      ? 'bg-red-600/15 border-red-500 shadow-md shadow-red-600/10'
                      : 'bg-[#030509] border-white/10 hover:border-white/25'
                  }`}
                >
                  <img
                    src="/assets/aistudio/Picsart_26-11-22_06-12-39-859_9b335e74.png"
                    alt="AURA — Aug Pro : Distraction Blocker"
                    className="w-10 h-10 rounded-xl object-cover border border-white/15 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-bold text-white whitespace-nowrap truncate">
                      AURA (Aug Pro : Distraction Blocker)
                    </div>
                    <div className="text-[11px] font-mono text-stone-400 truncate">
                      com.aurablock
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      selectedApp === 'aura' ? 'border-red-400 bg-red-600' : 'border-stone-600'
                    }`}
                  >
                    {selectedApp === 'aura' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-xl bg-red-600/15 text-red-400 flex items-center justify-center shrink-0 border border-red-500/30">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {isHindi
                    ? `${selectedAppName} — ऑनलाइन खाता विलोपन अनुरोध`
                    : `${selectedAppName} — Online Account Deletion Request`}
                </h2>
                <p className="text-xs text-stone-400 font-normal mt-0.5">
                  {isHindi
                    ? 'अपना पंजीकृत विवरण दर्ज करें ताकि हमारी सुरक्षा टीम आपके क्लाउड रिकॉर्ड्स को स्थायी रूप से हटा सके।'
                    : `Enter your registered ${selectedAppName} (${selectedPackageName}) details to permanently purge your cloud records.`}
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
                  className="bg-[#030509] border border-emerald-500/35 rounded-2xl p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-white">
                        {isHindi ? 'विलोपन अनुरोध सफलतापूर्वक दर्ज हुआ!' : 'Deletion Request Submitted Successfully!'}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="font-mono font-bold text-xs bg-white/10 text-[#C9A24B] px-3 py-1 rounded-lg border border-white/15">
                          {ticketId}
                        </span>
                        <span className="font-mono text-[11px] bg-red-600/20 text-red-300 px-2.5 py-1 rounded-lg border border-red-500/30">
                          {selectedAppName} ({selectedPackageName})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyTicket(ticketId)}
                          className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-stone-300 text-xs font-semibold flex items-center gap-1 hover:bg-white/10 cursor-pointer transition-all whitespace-nowrap"
                        >
                          {copiedId === ticketId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === ticketId ? (isHindi ? 'कॉपी हुआ' : 'Copied') : isHindi ? 'आईडी कॉपी करें' : 'Copy ID'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-stone-300">
                    {isHindi
                      ? `${selectedAppName} के लिए आपका खाता विलोपन अनुरोध (${email}) सफलतापूर्वक दर्ज कर लिया गया है। 7 व्यावसायिक दिनों के भीतर आपका खाता प्रोफ़ाइल एवं संबंधित क्लाउड रिकॉर्ड्स स्थायी रूप से हटा दिए जाएंगे।`
                      : `Your ${selectedAppName} account deletion request for (${email}) has been registered. Your cloud profile and associated records will be permanently deleted within 7 business days.`}
                  </p>

                  <div className="text-xs font-semibold pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-stone-300">
                      <Clock className="w-4 h-4 text-red-400" />
                      <span>{isHindi ? 'अनुमानित समय: 7 कार्य दिवसों के भीतर' : 'Estimated Time: Within 7 business days'}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('check-status');
                          handleSearchStatus();
                        }}
                        className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>{isHindi ? 'लाइव स्थिति चेक करें' : 'Check Live Status'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsSubmitted(false)}
                        className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-stone-200 font-semibold text-xs cursor-pointer whitespace-nowrap"
                      >
                        {isHindi ? 'नया अनुरोध भेजें' : 'Submit Another'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block font-bold text-white">
                        {isHindi ? 'पंजीकृत ईमेल पता *' : 'Registered Email Address *'}
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. your.email@gmail.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#030509] border border-white/15 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none focus:border-red-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-bold text-white flex items-center justify-between">
                        <span>{isHindi ? 'यूज़र UID / डिस्प्ले नाम / फोन' : 'Firebase UID / Name / Phone'}</span>
                        <span className="text-[10px] text-stone-400 font-normal">({isHindi ? 'वैकल्पिक' : 'Optional'})</span>
                      </label>
                      <input
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder={selectedApp === 'aura' ? 'Optional Firebase UID or Display Name' : 'e.g. User UID or +91...'}
                        className="w-full px-4 py-3 rounded-xl bg-[#030509] border border-white/15 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none focus:border-red-500 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-white flex items-center justify-between">
                      <span>{isHindi ? 'विलोपन का कारण' : 'Reason for Deletion'}</span>
                      <span className="text-[10px] text-stone-400 font-normal">({isHindi ? 'वैकल्पिक' : 'Optional'})</span>
                    </label>
                    <textarea
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={
                        isHindi
                          ? `आप अपना ${selectedAppName} खाता क्यों हटाना चाहते हैं...`
                          : `Tell us why you wish to delete your ${selectedAppName} account...`
                      }
                      className="w-full px-4 py-3 rounded-xl bg-[#030509] border border-white/15 text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none focus:border-red-500 transition-all resize-y"
                    />
                  </div>

                  {/* 24-Hour Rate Limit Warning */}
                  {rateLimitInfo.isLimited && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-xl bg-[#030509] border border-red-500/35 text-stone-200 text-xs space-y-2"
                    >
                      <div className="flex items-center gap-2 font-bold text-red-400">
                        <Clock className="w-4 h-4 shrink-0 animate-pulse" />
                        <span>
                          {isHindi ? 'अनुरोध प्रक्रियाधीन है (Request Under Review)' : 'Request In Progress'}
                        </span>
                      </div>
                      <p className="leading-relaxed text-[11px] text-stone-300">
                        {isHindi
                          ? `${selectedAppName} के लिए ईमेल (${email}) से हाल ही में एक विलोपन अनुरोध दर्ज किया जा चुका है। कृपया प्रतीक्षा करें:`
                          : `A deletion request for ${selectedAppName} (${email}) is already queued. Please wait before submitting again:`}
                      </p>
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/10 font-mono font-bold text-xs">
                        <span className="text-stone-300">{isHindi ? 'प्रतीक्षा समय:' : 'Wait Timer:'}</span>
                        <span className="text-[#C9A24B] text-xs sm:text-sm font-bold">
                          {formatCountdown(rateLimitInfo.remainingMs)}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={isSubmitting || rateLimitInfo.isLimited}
                      className={`px-6 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                        rateLimitInfo.isLimited
                          ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          : 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/20'
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                          <span>{isHindi ? 'सहेजा जा रहा है...' : 'Processing Request...'}</span>
                        </>
                      ) : rateLimitInfo.isLimited ? (
                        <>
                          <Clock className="w-4 h-4 shrink-0" />
                          <span>
                            {isHindi
                              ? `कृपया प्रतीक्षा करें (${formatCountdown(rateLimitInfo.remainingMs)})`
                              : `Please Wait (${formatCountdown(rateLimitInfo.remainingMs)})`}
                          </span>
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4 shrink-0" />
                          <span>
                            {isHindi
                              ? `${selectedAppName} खाता विलोपन अनुरोध जमा करें`
                              : `Submit ${selectedAppName} Deletion Request`}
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
                        className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-stone-200 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#C9A24B] shrink-0" />
                        <span>{isHindi ? 'ईमेल से भेजें' : 'Send via Email'}</span>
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
                        className="text-xs font-bold text-red-400 hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Search className="w-3.5 h-3.5 shrink-0" />
                        <span>{isHindi ? 'मौजूदा अनुरोध की स्थिति देखें' : 'Track Existing Request Status'}</span>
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
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-xl bg-red-600/15 text-red-400 flex items-center justify-center shrink-0 border border-red-500/30">
                <FileSearch className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {isHindi ? 'विलोपन अनुरोध की रियल-टाइम स्थिति ट्रैक करें' : 'Track Account Deletion Status'}
                </h2>
                <p className="text-xs text-stone-400 font-normal mt-0.5">
                  {isHindi
                    ? 'अपना पंजीकृत ईमेल आईडी या टिकट संदर्भ संख्या (DEL-XXXXXXX) दर्ज करके लाइव स्थिति जांचें।'
                    : 'Enter your registered email address or Ticket Reference ID (DEL-XXXXXXX) to fetch real-time status.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSearchStatus} className="space-y-3">
              <div className="space-y-1.5 text-xs sm:text-sm">
                <label className="font-bold text-white">
                  {isHindi ? 'पंजीकृत ईमेल या टिकट आईडी' : 'Registered Email or Ticket Reference ID'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      required
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g. your.email@gmail.com or DEL-ABC1234"
                      className="w-full pl-10 pr-4 py-3 bg-[#030509] border border-white/15 rounded-xl text-xs sm:text-sm text-white placeholder-stone-500 focus:outline-none focus:border-red-500 transition-all"
                    />
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  <button
                    type="submit"
                    disabled={isSearching}
                    className="px-7 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 whitespace-nowrap"
                  >
                    {isSearching ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                        <span>{isHindi ? 'सत्यापित हो रहा है...' : 'Fetching...'}</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 shrink-0" />
                        <span>{isHindi ? 'स्थिति जांचें' : 'Check Status'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {searchFinished && (
              <div className="space-y-4 pt-2 border-t border-white/10">
                {deletionResults.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[#030509] border border-white/10 text-center space-y-2">
                    <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
                    <h4 className="text-sm font-bold text-white">
                      {isHindi ? 'कोई विलोपन अनुरोध नहीं मिला' : 'No Deletion Records Found'}
                    </h4>
                    <p className="text-xs text-stone-400 max-w-sm mx-auto">
                      {isHindi
                        ? `"${searchQuery}" के लिए कोई सक्रिय विलोपन अनुरोध रिकॉर्ड नहीं मिला। कृपया अपने ईमेल या टिकट आईडी की पुष्टि करें।`
                        : `No account deletion records were found matching "${searchQuery}". Please verify your registered email or Ticket ID.`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-xs font-bold text-stone-300 flex items-center justify-between">
                      <span>
                        {isHindi
                          ? `कुल विलोपन रिकॉर्ड्स: ${deletionResults.length}`
                          : `Found ${deletionResults.length} Deletion Record(s)`}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSearchStatus()}
                        className="text-[11px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer font-bold whitespace-nowrap"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{isHindi ? 'रिफ्रेश करें' : 'Refresh'}</span>
                      </button>
                    </div>

                    {deletionResults.map((ticket) => {
                      const statusUpper = (ticket.status || 'PENDING').toUpperCase();
                      const isComplete = statusUpper === 'COMPLETED' || statusUpper === 'RESOLVED';
                      const isProcessing = statusUpper === 'PROCESSING' || statusUpper === 'IN PROGRESS';

                      return (
                        <div
                          key={ticket.id}
                          className="p-5 sm:p-6 rounded-2xl bg-[#030509] border border-white/10 shadow-sm space-y-4 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[#C9A24B] bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
                                  {ticket.ticketId || ticket.id}
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-red-600/15 border border-red-500/30 text-red-300 font-mono text-[11px] font-bold">
                                  {ticket.appName || 'Less Legal'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyTicket(ticket.ticketId || ticket.id)}
                                  className="text-stone-400 hover:text-white transition-colors cursor-pointer"
                                  title="Copy Ticket ID"
                                >
                                  {copiedId === (ticket.ticketId || ticket.id) ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                              <div className="text-[11px] text-stone-400 flex items-center gap-1.5">
                                <Clock className="w-3 h-3" />
                                <span>{new Date(ticket.timestamp).toLocaleString()}</span>
                              </div>
                            </div>

                            <div>{getStatusBadge(ticket.status)}</div>
                          </div>

                          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                            <div className="font-bold text-[11px] text-stone-300 flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
                              <span>{isHindi ? 'अनुरोध समाधान प्रगति (Status Progress)' : 'Request Status Progress'}</span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                              <div className="space-y-1">
                                <div className="h-1.5 rounded-full bg-emerald-500" />
                                <span className="text-emerald-300 whitespace-nowrap">
                                  {isHindi ? '1. प्राप्त हुआ' : '1. Received'}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    isProcessing || isComplete ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'
                                  }`}
                                />
                                <span
                                  className={`${
                                    isProcessing || isComplete ? 'text-emerald-300' : 'text-amber-300'
                                  } whitespace-nowrap`}
                                >
                                  {isHindi ? '2. समीक्षा' : '2. In Review'}
                                </span>
                              </div>

                              <div className="space-y-1">
                                <div
                                  className={`h-1.5 rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-white/15'}`}
                                />
                                <span className={`${isComplete ? 'text-emerald-300' : 'text-stone-400'} whitespace-nowrap`}>
                                  {isHindi ? '3. विलोपन पूर्ण' : '3. Completed'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                              <span className="text-stone-400 font-medium">
                                {isHindi ? 'पंजीकृत खाता ईमेल:' : 'Registered Account Email:'}
                              </span>
                              <div className="font-bold text-white break-all">{ticket.email}</div>
                            </div>

                            {ticket.userId && (
                              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                                <span className="text-stone-400 font-medium">
                                  {isHindi ? 'यूज़र आईडी / फोन:' : 'User ID / Phone:'}
                                </span>
                                <div className="font-mono font-bold text-white">{ticket.userId}</div>
                              </div>
                            )}

                            {ticket.reason && (
                              <div className="sm:col-span-2 p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                                <span className="text-stone-400 font-medium">
                                  {isHindi ? 'अनुरोध विवरण:' : 'Request Details:'}
                                </span>
                                <div className="text-stone-300 italic">{ticket.reason}</div>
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
      <div className="rounded-2xl bg-[#0D1220] border border-white/10 p-5 sm:p-6 space-y-3 text-xs sm:text-sm text-stone-300">
        <div className="font-bold text-sm sm:text-base text-white">
          {isHindi
            ? `${selectedAppName} ऐप में तुरंत डेटा/खाता हटाएं`
            : `In-App Instant Data Deletion — ${selectedAppName}`}
        </div>
        <p className="leading-relaxed">
          {selectedApp === 'aura'
            ? isHindi
              ? 'यदि आपके फोन में AURA इंस्टॉल है, तो आप सीधे ऐप के भीतर स्थानीय स्क्रीन-टाइम डेटा और ब्लॉकलिस्ट तुरंत साफ़ कर सकते हैं:'
              : 'If AURA is installed on your phone, you can wipe all local screen-time records and blocklists immediately:'
            : isHindi
              ? 'यदि आपके फोन में Less Legal ऐप इंस्टॉल है, तो आप सीधे ऐप की सेटिंग्स से अपना खाता हटा सकते हैं:'
              : 'If you have the Less Legal app installed on your phone, you can initiate deletion directly in app settings:'}
        </p>
        <div className="bg-[#030509] p-4 rounded-xl font-mono text-xs text-white font-bold flex items-center gap-2 overflow-x-auto border-l-4 border-red-500">
          <span className="text-red-400">▶</span>
          <span className="whitespace-nowrap">
            {selectedApp === 'aura'
              ? 'Open AURA → Profile → Reset App Data'
              : isHindi
                ? 'Less Legal खोलें → सेटिंग्स (Settings) → खाता (Account) → खाता एवं डेटा डिलीट करें'
                : 'Open Less Legal → Settings → Account → Delete Account & Data'}
          </span>
        </div>
      </div>

      {/* Explanatory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
        <div className="rounded-2xl bg-[#0D1220] border border-white/10 p-5 sm:p-6 space-y-3">
          <h3 className="text-base font-bold text-white">
            {isHindi ? 'कौन सा क्लाउड डेटा डिलीट होगा (7 कार्य दिवस)' : 'Cloud Data Permanently Deleted (Within 7 Business Days)'}
          </h3>
          <ul className="space-y-2.5 text-stone-300 list-disc pl-5 leading-relaxed">
            <li>
              <strong className="text-white">{isHindi ? 'खाता प्रोफ़ाइल:' : 'Firebase Auth Profile:'}</strong>{' '}
              {isHindi
                ? 'आपका नाम, ईमेल पता, प्रोफ़ाइल फ़ोटो और Firebase UID।'
                : 'Registered email, display name, photo URL, and Firebase UID.'}
            </li>
            <li>
              <strong className="text-white">
                {selectedApp === 'aura' ? 'AURA Firestore (auraUserProfiles):' : isHindi ? 'क्लाउड केस रिकॉर्ड्स:' : 'Less Legal Cloud Records:'}
              </strong>{' '}
              {selectedApp === 'aura'
                ? 'Onboarding preferences, focus goal, consent timestamp, and active Focus Room tags.'
                : isHindi
                  ? 'क्लाउड-सिंक किए गए केस डायरी रिकॉर्ड्स, नोट्स और पास स्थिति।'
                  : 'Cloud-synced Case Diary entries, notes, and ad-free pass mapping.'}
            </li>
          </ul>
        </div>

        <div className="rounded-2xl bg-[#0D1220] border border-white/10 p-5 sm:p-6 space-y-3">
          <h3 className="text-base font-bold text-white">
            {isHindi ? 'लोकल स्टोरेज एवं बैकअप' : 'On-Device Storage & Backups'}
          </h3>
          <ul className="space-y-2.5 text-stone-300 list-disc pl-5 leading-relaxed">
            <li>
              <strong className="text-white">On-Device Data:</strong>{' '}
              {selectedApp === 'aura'
                ? 'Screen time charts, blocklists, schedules, XP, and JSON backups stay solely on your device and are erased via Profile → Reset App Data or uninstall.'
                : isHindi
                  ? 'लोकल PDF व फाइलें ऐप स्टोरेज साफ़ करने या अनइंस्टॉल करने पर स्वतः हट जाती हैं।'
                  : 'Local PDFs and files are cleared when uninstalling Less Legal or clearing Android app storage.'}
            </li>
            <li>
              <strong className="text-white">Dedicated AURA Deletion Page:</strong>{' '}
              <button
                type="button"
                onClick={() => onNavigate('aura-delete-account')}
                className="text-red-400 hover:underline font-mono cursor-pointer"
              >
                /aura/delete-account
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Links */}
      <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('app-privacy')}
            className="text-stone-300 hover:text-red-400 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>{isHindi ? 'Less Legal गोपनीयता नीति' : 'Less Legal Privacy Policy'}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('aura-privacy')}
            className="text-stone-300 hover:text-red-400 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>AURA Privacy Policy</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('privacy')}
          className="text-stone-400 hover:text-white cursor-pointer whitespace-nowrap"
        >
          {isHindi ? 'वेबसाइट गोपनीयता नीति' : 'Website Privacy Policy'}
        </button>
      </div>
    </div>
  );
};
