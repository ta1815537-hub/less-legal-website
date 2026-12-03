import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AdviceThread, AdviceTopic } from '../types';
import { adviceChatService } from '../services/adviceChatService';
import {
  MessageSquare,
  Search,
  Send,
  CheckCircle2,
  Clock,
  Trash2,
  RefreshCw,
  ShieldCheck,
  Filter,
  Phone,
  MapPin,
  Mail,
  User,
  Copy,
  Check,
  Calendar,
  Tag,
  Globe,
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

const LANG_LABELS: Record<'en' | 'hi' | 'bn', string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  bn: 'Bengali (বাংলা)',
};

const SENDER_IDENTITIES = [
  'Less Creation Team',
  'Advocate Anurag Gurauli',
  'Less Creation Cyber Desk',
] as const;

const QUICK_REPLY_TEMPLATES = [
  {
    label: '1930 Cyber Helpline',
    text: 'Please call the National Cyber Crime Helpline 1930 immediately and file a complaint at cybercrime.gov.in. Save the acknowledgement number, transaction UTR, and screenshots safely.',
  },
  {
    label: 'Digital Arrest Defense',
    text: 'No police, CBI, ED, or court conducts interrogation or arrest over WhatsApp/Skype video call. Do not transfer any money and block the caller immediately. Share details here if you need filing guidance.',
  },
  {
    label: 'Need More Details',
    text: 'Thank you for contacting Less Creation Team. Please share the date of incident, app/platform name, and whether any payment or document was shared so we can guide you accurately.',
  },
  {
    label: 'Loan App Protection',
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

  const [statsEditor, setStatsEditor] = useState({ totalMessages: 877, usersAdvised: 652, happyUsers: 590 });
  const [savingStats, setSavingStats] = useState(false);

  useEffect(() => {
    const unsub = adviceChatService.subscribeAdviceImpactStats((s) => {
      setStatsEditor({
        totalMessages: s.totalMessages,
        usersAdvised: s.usersAdvised,
        happyUsers: s.happyUsers,
      });
    });
    return () => unsub();
  }, []);

  const stats = useMemo(() => {
    const total = threads.length;
    const open = threads.filter((t) => t.status === 'open').length;
    const replied = threads.filter((t) => t.status === 'replied').length;
    const resolved = threads.filter((t) => t.status === 'resolved').length;
    const totalUserMsgs = threads.reduce(
      (acc, t) => acc + (t.messages || []).filter((m) => m.sender === 'user').length,
      0
    );
    const totalAdvisedThreads = threads.filter((t) =>
      (t.messages || []).some((m) => m.sender === 'admin')
    ).length;
    const totalSatisfiedThreads = threads.filter(
      (t) => t.userSatisfied || t.status === 'resolved'
    ).length;
    return { total, open, replied, resolved, totalUserMsgs, totalAdvisedThreads, totalSatisfiedThreads };
  }, [threads]);

  const handleSavePublicStats = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStats(true);
    try {
      await adviceChatService.savePublicAdviceImpactStats(statsEditor);
      onShowToast('Homepage Advice Dashboard counters updated successfully', 'success');
    } catch {
      onShowToast('Failed to update Homepage Advice Dashboard counters', 'error');
    } finally {
      setSavingStats(false);
    }
  };

  const handleSyncFromLiveThreads = async () => {
    setSavingStats(true);
    try {
      const synced = {
        totalMessages: Math.max(statsEditor.totalMessages, stats.totalUserMsgs),
        usersAdvised: Math.max(statsEditor.usersAdvised, stats.totalAdvisedThreads),
        happyUsers: Math.max(statsEditor.happyUsers, stats.totalSatisfiedThreads),
      };
      await adviceChatService.savePublicAdviceImpactStats(synced);
      setStatsEditor(synced);
      onShowToast('Synced counters from live Advice Chat records', 'success');
    } catch {
      onShowToast('Failed to sync counters', 'error');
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
      setTimeout(() => setCopiedField((prev) => (prev === label ? null : prev)), 1800);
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
      onShowToast(`Reply sent as ${senderIdentity} to ${selectedThread.ownerName}`, 'success');
    } catch {
      onShowToast('Failed to send reply', 'error');
    } finally {
      setIsSending(false);
    }
  };

  const handleStatusChange = async (uid: string, status: AdviceThread['status']) => {
    try {
      await adviceChatService.updateAdviceThreadStatus(uid, status, adminEmail);
      onShowToast(`Thread marked as ${status}`, 'success');
    } catch {
      onShowToast('Failed to update thread status', 'error');
    }
  };

  const handleDelete = async (thread: AdviceThread) => {
    if (!window.confirm(`Delete advice chat thread for ${thread.ownerName} (${thread.ownerEmail})?`)) {
      return;
    }
    try {
      await adviceChatService.deleteAdviceThread(thread.ownerUid);
      onShowToast('Advice thread deleted', 'success');
    } catch {
      onShowToast('Failed to delete advice thread', 'error');
    }
  };

  const formatDateTime = (iso?: string) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || 'U').toUpperCase();
  };

  return (
    <div className="space-y-5">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total User Threads</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#111827]">{stats.total}</div>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFBEB] border border-amber-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Awaiting Reply</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-800">{stats.open}</div>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-[#EFF6FF] border border-blue-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Team Replied</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-800">{stats.replied}</div>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-[#ECFDF5] border border-emerald-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Resolved</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800">{stats.resolved}</div>
        </div>
      </div>

      {/* Homepage Public Advice Dashboard Counter Control */}
      <form
        onSubmit={handleSavePublicStats}
        className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs sm:text-sm font-extrabold text-[#111827]">
              Homepage Advice Impact Dashboard Counters
            </h3>
            <p className="text-[11px] text-slate-500">
              Live thread totals: {stats.totalUserMsgs} messages · {stats.totalAdvisedThreads} advised · {stats.totalSatisfiedThreads} satisfied/resolved
            </p>
          </div>
          <button
            type="button"
            onClick={handleSyncFromLiveThreads}
            disabled={savingStats}
            className="px-3 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#16A34A] border border-emerald-200 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            Sync From Threads
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
          <div>
            <label className="block text-[10px] font-bold uppercase text-blue-700 mb-1">
              Advice Messages
            </label>
            <input
              type="number"
              min={0}
              value={statsEditor.totalMessages}
              onChange={(e) => setStatsEditor((p) => ({ ...p, totalMessages: Math.max(0, Number(e.target.value) || 0) }))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#111827] outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-emerald-700 mb-1">
              Users Advised
            </label>
            <input
              type="number"
              min={0}
              value={statsEditor.usersAdvised}
              onChange={(e) => setStatsEditor((p) => ({ ...p, usersAdvised: Math.max(0, Number(e.target.value) || 0) }))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#111827] outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-amber-700 mb-1">
              Happy Citizens
            </label>
            <input
              type="number"
              min={0}
              value={statsEditor.happyUsers}
              onChange={(e) => setStatsEditor((p) => ({ ...p, happyUsers: Math.max(0, Number(e.target.value) || 0) }))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#111827] outline-none focus:border-amber-500"
            />
          </div>
          <button
            type="submit"
            disabled={savingStats}
            className="px-4 py-2 rounded-xl bg-[#111827] hover:bg-[#1DB96E] text-white text-xs font-bold cursor-pointer whitespace-nowrap transition-colors"
          >
            {savingStats ? 'Saving...' : 'Save Counters'}
          </button>
        </div>
      </form>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, phone, city, UID, or message..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-[#1DB96E]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto no-scrollbar pb-1 md:pb-0">
          <div className="flex items-center gap-1.5 shrink-0 text-xs font-bold text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
          </div>
          {(['all', 'open', 'replied', 'resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-[#1DB96E] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workspace */}
      {loading ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#1DB96E] mb-2" />
          <p className="text-xs font-medium text-slate-500">Syncing Advice Chat Desk...</p>
        </div>
      ) : filteredThreads.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 space-y-2">
          <MessageSquare className="w-7 h-7 text-[#1DB96E] mx-auto" />
          <div className="text-sm font-bold text-[#111827]">No Advice Conversations Found</div>
          <p className="text-xs text-slate-500">
            Messages sent by users from the Advice Chat Room will appear here with full user details for Less Creation Team reply.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: User Conversations Queue */}
          <div className="lg:col-span-4 space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
            {filteredThreads.map((t) => {
              const active = t.ownerUid === selectedUid;
              const lastMsg = t.messages[t.messages.length - 1];
              const isAwaiting = t.unreadByAdmin || t.status === 'open';
              return (
                <button
                  key={t.ownerUid}
                  type="button"
                  onClick={() => setSelectedUid(t.ownerUid)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    active
                      ? 'bg-[#ECFDF5]/70 border-[#1DB96E] shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {t.ownerPhotoUrl ? (
                        <img
                          src={t.ownerPhotoUrl}
                          alt={t.ownerName}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#E8F8F0] border border-[#1DB96E]/30 text-[#16A34A] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                          {getInitials(t.ownerName)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {isAwaiting && (
                            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" title="Awaiting Less Legal Team reply" />
                          )}
                          <span className="font-bold text-xs sm:text-sm text-[#111827] truncate">
                            {t.ownerName}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">
                          {t.ownerEmail}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase whitespace-nowrap shrink-0 px-2 py-0.5 rounded-md ${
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

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-slate-500 font-medium">
                    <span className="font-bold text-[#16A34A]">{TOPIC_LABELS[t.topic]}</span>
                    {t.ownerPhone && <span>• {t.ownerPhone}</span>}
                    {(t.ownerState || t.ownerCity) && <span>• {t.ownerState || t.ownerCity}</span>}
                  </div>

                  {lastMsg && (
                    <p className="text-xs text-[#475569] line-clamp-2 leading-snug">
                      <span className="font-semibold text-[#111827]">
                        {lastMsg.sender === 'admin' ? `${lastMsg.senderName}: ` : 'User: '}
                      </span>
                      {lastMsg.text}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-0.5">
                    <span>{t.messages.length} msg(s)</span>
                    <span>{formatDateTime(t.lastMessageAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Complete User Details Card + Conversation + Less Legal Team Reply Desk */}
          <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden flex flex-col">
            {selectedThread ? (
              <>
                {/* Top Header + Status Actions */}
                <div className="p-4 sm:p-5 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {selectedThread.ownerPhotoUrl ? (
                      <img
                        src={selectedThread.ownerPhotoUrl}
                        alt={selectedThread.ownerName}
                        className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#E8F8F0] border border-[#1DB96E]/30 text-[#16A34A] text-sm font-extrabold flex items-center justify-center shrink-0">
                        {getInitials(selectedThread.ownerName)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
                        <span className="font-extrabold text-sm sm:text-base text-[#111827] truncate">
                          {selectedThread.ownerName}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[#16A34A] text-[10px] font-bold whitespace-nowrap">
                          Verified Google User
                        </span>
                      </div>
                      <div className="text-xs text-[#475569] truncate mt-0.5">
                        {TOPIC_LABELS[selectedThread.topic]} · {selectedThread.messages.length} total message(s)
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                    {(['open', 'replied', 'resolved'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(selectedThread.ownerUid, st)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          selectedThread.status === st
                            ? 'bg-[#1DB96E] text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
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

                {/* FULL USER DETAILS CARD */}
                <div className="p-4 sm:p-5 bg-white border-b border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#16A34A] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>User Complete Details</span>
                    </span>
                    {selectedThread.resolvedBy && (
                      <span className="text-[11px] text-slate-500 font-mono truncate">
                        Last handled by: {selectedThread.resolvedBy}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                    {/* Verified Email */}
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between gap-2 min-w-0">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                          <Mail className="w-3 h-3 shrink-0" />
                          <span>Email</span>
                        </div>
                        <div className="font-mono font-semibold text-[#111827] truncate mt-0.5">
                          {selectedThread.ownerEmail}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('email', selectedThread.ownerEmail)}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-[#16A34A] cursor-pointer shrink-0"
                        title="Copy Email"
                      >
                        {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {/* Phone / WhatsApp */}
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between gap-2 min-w-0">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                          <Phone className="w-3 h-3 shrink-0" />
                          <span>Phone / WhatsApp</span>
                        </div>
                        <div className="font-mono font-semibold text-[#111827] truncate mt-0.5">
                          {selectedThread.ownerPhone || 'Not provided'}
                        </div>
                      </div>
                      {selectedThread.ownerPhone && (
                        <button
                          type="button"
                          onClick={() => handleCopy('phone', selectedThread.ownerPhone || '')}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-[#16A34A] cursor-pointer shrink-0"
                          title="Copy Phone"
                        >
                          {copiedField === 'phone' ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>

                    {/* State / City */}
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 min-w-0">
                      <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>State / Location</span>
                      </div>
                      <div className="font-semibold text-[#111827] truncate mt-0.5">
                        {selectedThread.ownerState || selectedThread.ownerCity || 'Not specified'}
                        {selectedThread.ownerState && selectedThread.ownerCity && selectedThread.ownerCity !== selectedThread.ownerState
                          ? ` (${selectedThread.ownerCity})`
                          : ''}
                      </div>
                    </div>

                    {/* Account UID */}
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between gap-2 min-w-0">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-slate-400 uppercase">User UID</div>
                        <div className="font-mono text-[11px] font-semibold text-[#111827] truncate mt-0.5">
                          {selectedThread.ownerUid}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('uid', selectedThread.ownerUid)}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-[#16A34A] cursor-pointer shrink-0"
                        title="Copy UID"
                      >
                        {copiedField === 'uid' ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {/* Topic & Language */}
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 min-w-0">
                      <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                        <Tag className="w-3 h-3 shrink-0" />
                        <span>Topic & Language</span>
                      </div>
                      <div className="font-semibold text-[#111827] truncate mt-0.5 flex items-center gap-1.5">
                        <Globe className="w-3 h-3 text-[#16A34A] shrink-0" />
                        <span className="truncate">
                          {TOPIC_LABELS[selectedThread.topic]} ({LANG_LABELS[selectedThread.preferredLang || 'en']})
                        </span>
                      </div>
                    </div>

                    {/* Timestamps & Daily Usage */}
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 min-w-0">
                      <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <span>Started / Last Active</span>
                      </div>
                      <div className="text-[11px] font-mono font-semibold text-[#111827] truncate mt-0.5">
                        {formatDateTime(selectedThread.lastMessageAt)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* LIVE CONVERSATION FEED */}
                <div className="p-4 sm:p-5 bg-[#F7F9FB] min-h-[260px] max-h-[380px] overflow-y-auto space-y-3">
                  {selectedThread.messages.map((msg) => {
                    const isAdminMsg = msg.sender === 'admin';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isAdminMsg ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed border shadow-xs ${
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
                              {isAdminMsg ? (
                                <>
                                  <span>{msg.senderName}</span>
                                  <FacebookBlueVerifiedBadge className="w-3.5 h-3.5" title="Official Verified" />
                                </>
                              ) : (
                                <>
                                  <Clock className="w-3 h-3 shrink-0" />
                                  <span>{msg.senderName}</span>
                                </>
                              )}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {formatDateTime(msg.createdAt)}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={chatFeedEndRef} />
                </div>

                {/* LESS LEGAL TEAM REPLY COMPOSER */}
                <form onSubmit={handleSendReply} className="p-4 bg-white border-t border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold text-slate-500">Reply As:</span>
                      {SENDER_IDENTITIES.map((idLabel) => (
                        <button
                          key={idLabel}
                          type="button"
                          onClick={() => setSenderIdentity(idLabel)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 border transition-colors inline-flex items-center gap-1 ${
                            senderIdentity === idLabel
                              ? 'bg-[#ECFDF5] text-[#16A34A] border-[#1DB96E]/50'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>{idLabel}</span>
                          <FacebookBlueVerifiedBadge className="w-3 h-3" title="Official Verified" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 1-Click Guidance Templates */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">Quick Reply:</span>
                    {QUICK_REPLY_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => setReplyText(tpl.text)}
                        className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200 hover:border-[#1DB96E]/40 text-[11px] font-semibold text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        + {tpl.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Write official reply from ${senderIdentity} to ${selectedThread.ownerName}...`}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-[#111827] outline-none focus:border-[#1DB96E] focus:bg-white transition-colors resize-none"
                    />
                    <button
                      type="submit"
                      disabled={isSending || !replyText.trim()}
                      className="px-5 py-3 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 shadow-xs transition-all"
                    >
                      <Send className="w-3.5 h-3.5 shrink-0" />
                      <span>{isSending ? 'Sending Reply...' : 'Send Reply'}</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-12 text-xs text-slate-500">
                Select a user conversation on the left to view full details and send a Less Creation Team reply.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
