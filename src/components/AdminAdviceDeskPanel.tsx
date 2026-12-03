import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AdviceThread, AdviceTopic } from '../types';
import {
  adviceChatService,
  calculateThreeDayIncrement,
  DEFAULT_ADVICE_IMPACT_STATS,
} from '../services/adviceChatService';
import {
  MessageSquare,
  Search,
  Send,
  Trash2,
  RefreshCw,
  Phone,
  MapPin,
  Mail,
  Copy,
  Check,
  BarChart3,
  ChevronDown,
  ChevronUp,
  WhatsApp,
  FacebookBlueVerifiedBadge,
} from './icons/XmlIcons';

interface AdminAdviceDeskPanelProps {
  adminEmail: string;
  onShowToast: (message: string, type: 'success' | 'error') => void;
  externalThreads?: AdviceThread[];
  externalLoading?: boolean;
}

const TOPIC_LABELS: Record<AdviceTopic, string> = {
  cyber_fraud: 'Cyber Fraud / 1930',
  digital_arrest: 'Digital Arrest Defense',
  loan_app: 'Loan App Harassment',
  consumer_rti: 'Consumer / RTI',
  app_pass: 'Less Legal App & Pass',
};

const SENDER_IDENTITIES = [
  'Less Creation Team',
  'Advocate Anurag Gurauli',
  'Less Creation Cyber Desk',
] as const;

const QUICK_REPLY_TEMPLATES = [
  {
    label: '1930 Helpline',
    text: 'Please call the National Cyber Crime Helpline 1930 immediately and file a complaint at cybercrime.gov.in. Save the acknowledgement number, transaction UTR, and screenshots safely.',
  },
  {
    label: 'Digital Arrest',
    text: 'No police, CBI, ED, or court conducts interrogation or arrest over WhatsApp/Skype video call. Do not transfer any money and block the caller immediately. Share details here if you need filing guidance.',
  },
  {
    label: 'Need Details',
    text: 'Thank you for contacting Less Creation Team. Please share the date of incident, app/platform name, and whether any payment or document was shared so we can guide you accurately.',
  },
  {
    label: 'Loan App Shield',
    text: 'Do not pay extortion demands to unauthorized loan apps. Disable app permissions, inform your contacts not to respond to fake messages, and file a grievance on Sachet (RBI) and cybercrime.gov.in.',
  },
];

export const AdminAdviceDeskPanel: React.FC<AdminAdviceDeskPanelProps> = ({
  adminEmail,
  onShowToast,
  externalThreads,
  externalLoading,
}) => {
  const [internalThreads, setInternalThreads] = useState<AdviceThread[]>([]);
  const [internalLoading, setInternalLoading] = useState(true);

  const threads = externalThreads ?? internalThreads;
  const loading = externalThreads !== undefined ? Boolean(externalLoading) : internalLoading;

  const [statusFilter, setStatusFilter] = useState<'all' | AdviceThread['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [senderIdentity, setSenderIdentity] = useState<string>(SENDER_IDENTITIES[0]);
  const [isSending, setIsSending] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showCounterBar, setShowCounterBar] = useState(false);
  const chatFeedEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (externalThreads !== undefined) return;
    setInternalLoading(true);
    const unsub = adviceChatService.listenAllAdviceThreadsForAdmin(
      (list) => {
        setInternalThreads(list);
        setInternalLoading(false);
      },
      () => {
        setInternalLoading(false);
        onShowToast('Failed to load advice chat threads', 'error');
      }
    );
    return () => unsub();
  }, [externalThreads, onShowToast]);

  useEffect(() => {
    if (threads.length === 0) {
      setSelectedUid(null);
      return;
    }
    setSelectedUid((prev) => {
      if (prev && threads.some((t) => t.ownerUid === prev)) return prev;
      return threads[0].ownerUid;
    });
  }, [threads]);

  // Public Counter Control (Collapsed by default so UI stays clean & simple)
  const [statsEditor, setStatsEditor] = useState({
    totalMessages: DEFAULT_ADVICE_IMPACT_STATS.totalMessages,
    usersAdvised: DEFAULT_ADVICE_IMPACT_STATS.usersAdvised,
    happyUsers: DEFAULT_ADVICE_IMPACT_STATS.happyUsers,
    feedbackCount: 0,
  });
  const [savingStats, setSavingStats] = useState(false);
  const threeDayAuto = calculateThreeDayIncrement();

  useEffect(() => {
    const unsub = adviceChatService.subscribeAdviceImpactStats((s) => {
      const fb = s.feedbackCount || 0;
      // Display raw stored base numbers inside editor so admin doesn't double-add 3-day increment
      setStatsEditor({
        totalMessages: Math.max(DEFAULT_ADVICE_IMPACT_STATS.totalMessages, s.totalMessages - threeDayAuto - fb),
        usersAdvised: Math.max(DEFAULT_ADVICE_IMPACT_STATS.usersAdvised, s.usersAdvised - threeDayAuto - fb),
        happyUsers: Math.max(DEFAULT_ADVICE_IMPACT_STATS.happyUsers, s.happyUsers - threeDayAuto - fb),
        feedbackCount: fb,
      });
    });
    return () => unsub();
  }, [threeDayAuto]);

  const counts = useMemo(() => {
    const open = threads.filter((t) => t.status === 'open').length;
    const replied = threads.filter((t) => t.status === 'replied').length;
    const resolved = threads.filter((t) => t.status === 'resolved').length;
    return { all: threads.length, open, replied, resolved };
  }, [threads]);

  const handleSavePublicStats = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStats(true);
    try {
      await adviceChatService.savePublicAdviceImpactStats(statsEditor);
      onShowToast('Homepage counters updated successfully', 'success');
    } catch {
      onShowToast('Failed to update homepage counters', 'error');
    } finally {
      setSavingStats(false);
    }
  };

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        t.ownerName.toLowerCase().includes(q) ||
        t.ownerEmail.toLowerCase().includes(q) ||
        t.ownerUid.toLowerCase().includes(q) ||
        (t.ownerPhone || '').toLowerCase().includes(q) ||
        (t.ownerState || '').toLowerCase().includes(q) ||
        (t.ownerCity || '').toLowerCase().includes(q) ||
        TOPIC_LABELS[t.topic].toLowerCase().includes(q) ||
        t.messages.some((m) => m.text.toLowerCase().includes(q))
      );
    });
  }, [threads, statusFilter, searchQuery]);

  const selectedThread = useMemo(
    () => threads.find((t) => t.ownerUid === selectedUid) || null,
    [threads, selectedUid]
  );

  useEffect(() => {
    if (selectedThread?.messages?.length) {
      chatFeedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedThread?.ownerUid, selectedThread?.messages?.length]);

  const handleCopy = (label: string, value: string) => {
    try {
      navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField((prev) => (prev === label ? null : prev)), 1600);
    } catch {}
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !replyText.trim() || isSending) return;

    setIsSending(true);
    try {
      await adviceChatService.sendAdminAdviceReply(
        selectedThread,
        replyText.trim(),
        adminEmail,
        senderIdentity
      );
      setReplyText('');
      onShowToast(`Reply sent to ${selectedThread.ownerName}`, 'success');
    } catch {
      onShowToast('Failed to send reply', 'error');
    } finally {
      setIsSending(false);
    }
  };

  const handleStatusChange = async (uid: string, status: AdviceThread['status']) => {
    try {
      await adviceChatService.updateAdviceThreadStatus(uid, status, adminEmail);
      onShowToast(`Status updated to ${status}`, 'success');
    } catch {
      onShowToast('Failed to update status', 'error');
    }
  };

  const handleDelete = async (thread: AdviceThread) => {
    if (!window.confirm(`Delete advice conversation for ${thread.ownerName}?`)) {
      return;
    }
    try {
      await adviceChatService.deleteAdviceThread(thread.ownerUid);
      onShowToast('Conversation deleted', 'success');
    } catch {
      onShowToast('Failed to delete conversation', 'error');
    }
  };

  const formatShortTime = (iso?: string) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || 'U').toUpperCase();
  };

  const formatPhoneDigits = (phone?: string) => (phone || '').replace(/\D/g, '').slice(-10);

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
      {/* SINGLE CLEAN TOP TOOLBAR */}
      <div className="shrink-0 px-4 py-2.5 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-md">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, state, email..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-white border border-slate-200 outline-none focus:border-[#1DB96E]"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['all', 'open', 'replied', 'resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold capitalize whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-[#1DB96E] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st} ({counts[st]})
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowCounterBar((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
              showCounterBar
                ? 'bg-[#111827] text-white border-[#111827]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Homepage Stats</span>
            {showCounterBar ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* OPTIONAL COLLAPSIBLE HOMEPAGE COUNTER STRIP */}
      {showCounterBar && (
        <form
          onSubmit={handleSavePublicStats}
          className="shrink-0 px-4 py-3 bg-[#ECFDF5]/60 border-b border-emerald-200/80 flex flex-wrap items-end gap-3"
        >
          <div className="text-[11px] text-emerald-900 font-semibold mr-2">
            Auto +3-Day Increment: <span className="font-mono font-extrabold">+{threeDayAuto}</span> · Chat Feedback Bonus:{' '}
            <span className="font-mono font-extrabold">+{statsEditor.feedbackCount}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <label className="text-[10px] font-bold text-slate-600 flex items-center gap-1.5">
              <span>Messages Base:</span>
              <input
                type="number"
                min={0}
                value={statsEditor.totalMessages}
                onChange={(e) => setStatsEditor((p) => ({ ...p, totalMessages: Math.max(0, Number(e.target.value) || 0) }))}
                className="w-20 px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#111827] outline-none focus:border-[#1DB96E]"
              />
            </label>
            <label className="text-[10px] font-bold text-slate-600 flex items-center gap-1.5">
              <span>Advised Base:</span>
              <input
                type="number"
                min={0}
                value={statsEditor.usersAdvised}
                onChange={(e) => setStatsEditor((p) => ({ ...p, usersAdvised: Math.max(0, Number(e.target.value) || 0) }))}
                className="w-20 px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#111827] outline-none focus:border-[#1DB96E]"
              />
            </label>
            <label className="text-[10px] font-bold text-slate-600 flex items-center gap-1.5">
              <span>Happy Base:</span>
              <input
                type="number"
                min={0}
                value={statsEditor.happyUsers}
                onChange={(e) => setStatsEditor((p) => ({ ...p, happyUsers: Math.max(0, Number(e.target.value) || 0) }))}
                className="w-20 px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#111827] outline-none focus:border-[#1DB96E]"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={savingStats}
            className="px-3.5 py-1.5 rounded-lg bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            {savingStats ? 'Saving...' : 'Save Base'}
          </button>
        </form>
      )}

      {/* FULL-SCREEN LANDSCAPE 2-COLUMN WORKSPACE */}
      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
          <RefreshCw className="w-6 h-6 animate-spin text-[#1DB96E] mb-2" />
          <p className="text-xs font-medium text-slate-500">Loading Citizens Queue...</p>
        </div>
      ) : filteredThreads.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-[#1DB96E]/60" />
          <div className="text-sm font-bold text-[#111827]">No Citizens Found</div>
          <p className="text-xs text-slate-500 max-w-md">
            When users sign in and submit their State, Mobile Number, or message in the Advice Chat Room, they appear here automatically.
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* LEFT PANE: CITIZENS LIST (STATE + PHONE PROMINENTLY SHOWN) */}
          <div className="w-full lg:w-[340px] xl:w-[380px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 overflow-y-auto max-h-[300px] lg:max-h-none divide-y divide-slate-100 bg-white">
            {filteredThreads.map((t) => {
              const active = t.ownerUid === selectedUid;
              const lastMsg = t.messages[t.messages.length - 1];
              const isAwaiting = t.unreadByAdmin || t.status === 'open';
              const displayPhone = formatPhoneDigits(t.ownerPhone);
              const displayState = t.ownerState || t.ownerCity;

              return (
                <button
                  key={t.ownerUid}
                  type="button"
                  onClick={() => setSelectedUid(t.ownerUid)}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer flex items-start gap-3 ${
                    active
                      ? 'bg-[#ECFDF5]/80 border-l-[3px] border-l-[#1DB96E]'
                      : 'hover:bg-slate-50/90 border-l-[3px] border-l-transparent'
                  }`}
                >
                  {t.ownerPhotoUrl ? (
                    <img
                      src={t.ownerPhotoUrl}
                      alt={t.ownerName}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0 mt-0.5"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#E8F8F0] text-[#16A34A] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                      {getInitials(t.ownerName)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isAwaiting && (
                          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                        )}
                        <span className="font-bold text-xs sm:text-sm text-[#111827] truncate">
                          {t.ownerName}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap shrink-0">
                        {formatShortTime(t.lastMessageAt)}
                      </span>
                    </div>

                    {/* Saved Mobile & State Line */}
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[#0F172A] flex-wrap">
                      {displayPhone && (
                        <span className="inline-flex items-center gap-1 text-[#16A34A] font-mono">
                          <Phone className="w-3 h-3 shrink-0" />
                          <span>+91 {displayPhone}</span>
                        </span>
                      )}
                      {displayState && (
                        <span className="inline-flex items-center gap-1 text-slate-600 truncate">
                          <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                          <span className="truncate">{displayState}</span>
                        </span>
                      )}
                    </div>

                    {/* Preview Line */}
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-slate-500 truncate">
                        {lastMsg
                          ? `${lastMsg.sender === 'admin' ? 'Team: ' : ''}${lastMsg.text}`
                          : 'Registered · Ready for advice'}
                      </p>
                      <span
                        className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                          t.status === 'open'
                            ? 'bg-amber-100 text-amber-800'
                            : t.status === 'replied'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT PANE: CITIZEN PROFILE STRIP + CHAT FEED + REPLY COMPOSER */}
          <div className="flex-1 min-w-0 flex flex-col bg-[#F7F9FB]">
            {selectedThread ? (
              <>
                {/* CLEAN SINGLE HEADER BAR WITH CITIZEN STATE & PHONE QUICK ACTIONS */}
                <div className="shrink-0 px-4 sm:px-5 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-sm sm:text-base text-[#111827] truncate">
                        {selectedThread.ownerName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 inline-flex items-center gap-1 truncate">
                        <Mail className="w-3 h-3 shrink-0" />
                        <span>{selectedThread.ownerEmail}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('uid', selectedThread.ownerUid)}
                        className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-mono text-slate-600 inline-flex items-center gap-1 cursor-pointer"
                        title="Copy User UID"
                      >
                        {copiedField === 'uid' ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                        <span>UID</span>
                      </button>
                    </div>

                    {/* State + Phone Action Row */}
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 text-[#111827] font-semibold">
                        <MapPin className="w-3 h-3 text-[#16A34A]" />
                        <span>{selectedThread.ownerState || selectedThread.ownerCity || 'State not set'}</span>
                      </span>

                      {formatPhoneDigits(selectedThread.ownerPhone) ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#ECFDF5] border border-emerald-200 text-[#065F46] font-mono font-bold">
                          <Phone className="w-3 h-3 text-[#16A34A]" />
                          <span>+91 {formatPhoneDigits(selectedThread.ownerPhone)}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy('phone', formatPhoneDigits(selectedThread.ownerPhone))}
                            className="p-0.5 hover:text-[#16A34A] cursor-pointer"
                            title="Copy Mobile Number"
                          >
                            {copiedField === 'phone' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          </button>
                          <a
                            href={`tel:+91${formatPhoneDigits(selectedThread.ownerPhone)}`}
                            className="px-1.5 py-0.5 rounded bg-white text-[#111827] hover:text-[#16A34A] text-[10px] font-sans font-bold"
                            title="Call Citizen"
                          >
                            Call
                          </a>
                          <a
                            href={`https://wa.me/91${formatPhoneDigits(selectedThread.ownerPhone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-1.5 py-0.5 rounded bg-[#25D366] text-white text-[10px] font-sans font-bold inline-flex items-center gap-1"
                            title="Open WhatsApp"
                          >
                            <WhatsApp className="w-2.5 h-2.5" />
                            <span>WA</span>
                          </a>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">No phone number</span>
                      )}
                    </div>
                  </div>

                  {/* Single-Line Status Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {(['open', 'replied', 'resolved'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(selectedThread.ownerUid, st)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          selectedThread.status === st
                            ? 'bg-[#1DB96E] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedThread)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      title="Delete Thread"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* CLEAN SCROLLABLE CHAT FEED */}
                <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3">
                  {selectedThread.messages.length === 0 ? (
                    <div className="my-8 mx-auto max-w-md p-4 rounded-xl bg-white border border-slate-200 text-center space-y-1">
                      <div className="text-xs font-bold text-[#111827]">
                        Citizen Completed State & Phone Verification
                      </div>
                      <p className="text-[11px] text-slate-500">
                        You can proactively send an introductory message below or call/WhatsApp +91{' '}
                        {formatPhoneDigits(selectedThread.ownerPhone) || '—'}.
                      </p>
                    </div>
                  ) : (
                    selectedThread.messages.map((msg) => {
                      const isAdminMsg = msg.sender === 'admin';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isAdminMsg ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed border ${
                              isAdminMsg
                                ? 'bg-[#111827] text-white border-[#111827] rounded-br-sm'
                                : 'bg-white text-[#111827] border-slate-200 rounded-bl-sm'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4 mb-1">
                              <span
                                className={`text-[10px] font-bold inline-flex items-center gap-1 ${
                                  isAdminMsg ? 'text-emerald-300' : 'text-[#16A34A]'
                                }`}
                              >
                                <span>{msg.senderName}</span>
                                {isAdminMsg && (
                                  <FacebookBlueVerifiedBadge className="w-3.5 h-3.5" title="Official Verified" />
                                )}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">
                                {formatShortTime(msg.createdAt)}
                              </span>
                            </div>
                            <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatFeedEndRef} />
                </div>

                {/* CLEAN BOTTOM REPLY CONSOLE */}
                <form onSubmit={handleSendReply} className="shrink-0 p-3.5 sm:p-4 bg-white border-t border-slate-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {SENDER_IDENTITIES.map((idLabel) => (
                        <button
                          key={idLabel}
                          type="button"
                          onClick={() => setSenderIdentity(idLabel)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer whitespace-nowrap shrink-0 border inline-flex items-center gap-1 ${
                            senderIdentity === idLabel
                              ? 'bg-[#ECFDF5] text-[#16A34A] border-[#1DB96E]/50'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>{idLabel}</span>
                          <FacebookBlueVerifiedBadge className="w-3 h-3" />
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {QUICK_REPLY_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.label}
                          type="button"
                          onClick={() => setReplyText(tpl.text)}
                          className="px-2 py-1 rounded-md bg-slate-50 hover:bg-[#ECFDF5] border border-slate-200 text-[10px] font-semibold text-slate-600 hover:text-[#16A34A] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          + {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-end gap-2.5">
                    <textarea
                      rows={2}
                      maxLength={1000}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          if (replyText.trim() && !isSending) {
                            handleSendReply(e as unknown as React.FormEvent);
                          }
                        }
                      }}
                      placeholder={`Reply as ${senderIdentity} to ${selectedThread.ownerName}...`}
                      className="flex-1 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] outline-none focus:border-[#1DB96E] focus:bg-white resize-none"
                    />
                    <button
                      type="submit"
                      disabled={isSending || !replyText.trim()}
                      className="px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5 shrink-0" />
                      <span>{isSending ? 'Sending...' : 'Send Reply'}</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-12 text-xs text-slate-500">
                Select a citizen from the left list to view details and reply.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
