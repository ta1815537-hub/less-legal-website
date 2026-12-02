import React, { useState, useEffect, useMemo } from 'react';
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
} from './icons/XmlIcons';

interface AdminAdviceDeskPanelProps {
  adminEmail: string;
  onShowToast: (message: string, type: 'success' | 'error') => void;
}

const TOPIC_LABELS: Record<AdviceTopic, string> = {
  cyber_fraud: 'Cyber Fraud / 1930',
  digital_arrest: 'Digital Arrest Defense',
  loan_app: 'Loan App Harassment',
  consumer_rti: 'Consumer / RTI',
  app_pass: 'Less Legal App & Pass',
};

export const AdminAdviceDeskPanel: React.FC<AdminAdviceDeskPanelProps> = ({
  adminEmail,
  onShowToast,
}) => {
  const [threads, setThreads] = useState<AdviceThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | AdviceThread['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsub = adviceChatService.listenAllAdviceThreadsForAdmin(
      (list) => {
        setThreads(list);
        setLoading(false);
        setSelectedUid((prev) => {
          if (prev && list.some((t) => t.ownerUid === prev)) return prev;
          return list[0]?.ownerUid || null;
        });
      },
      () => {
        setLoading(false);
        onShowToast('Failed to load advice chat threads', 'error');
      }
    );
    return () => unsub();
  }, [onShowToast]);

  const stats = useMemo(() => {
    const total = threads.length;
    const open = threads.filter((t) => t.status === 'open').length;
    const replied = threads.filter((t) => t.status === 'replied').length;
    const resolved = threads.filter((t) => t.status === 'resolved').length;
    return { total, open, replied, resolved };
  }, [threads]);

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        t.ownerName.toLowerCase().includes(q) ||
        t.ownerEmail.toLowerCase().includes(q) ||
        TOPIC_LABELS[t.topic].toLowerCase().includes(q) ||
        t.messages.some((m) => m.text.toLowerCase().includes(q))
      );
    });
  }, [threads, statusFilter, searchQuery]);

  const selectedThread = useMemo(
    () => threads.find((t) => t.ownerUid === selectedUid) || null,
    [threads, selectedUid]
  );

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !replyText.trim() || isSending) return;

    setIsSending(true);
    try {
      await adviceChatService.sendAdminAdviceReply(selectedThread, replyText.trim(), adminEmail);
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

  return (
    <div className="space-y-5">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Threads</div>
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

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search citizen name, email, query..."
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
          <p className="text-xs font-medium text-slate-500">Syncing Live Advice Desk...</p>
        </div>
      ) : filteredThreads.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 space-y-2">
          <MessageSquare className="w-7 h-7 text-[#1DB96E] mx-auto" />
          <div className="text-sm font-bold text-[#111827]">No Advice Threads Found</div>
          <p className="text-xs text-slate-500">
            Verified citizen queries sent from the Advice Chat Room will appear here live.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Thread Queue */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredThreads.map((t) => {
              const active = t.ownerUid === selectedUid;
              const lastMsg = t.messages[t.messages.length - 1];
              return (
                <button
                  key={t.ownerUid}
                  type="button"
                  onClick={() => setSelectedUid(t.ownerUid)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    active
                      ? 'bg-[#ECFDF5]/60 border-[#1DB96E] shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs sm:text-sm text-[#111827] truncate">
                      {t.ownerName}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase whitespace-nowrap shrink-0 ${
                        t.status === 'open'
                          ? 'text-amber-700'
                          : t.status === 'replied'
                            ? 'text-blue-700'
                            : 'text-[#16A34A]'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono truncate">
                    {t.ownerEmail} · {TOPIC_LABELS[t.topic]}
                  </div>
                  {lastMsg && (
                    <p className="text-xs text-[#475569] line-clamp-2 leading-snug">
                      {lastMsg.sender === 'admin' ? 'Team: ' : ''}
                      {lastMsg.text}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Active Conversation & Reply Composer */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden flex flex-col min-h-[480px] max-h-[580px]">
            {selectedThread ? (
              <>
                <div className="p-4 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
                      <span className="font-extrabold text-sm text-[#111827] truncate">
                        {selectedThread.ownerName}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                      {selectedThread.ownerEmail} · {TOPIC_LABELS[selectedThread.topic]}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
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

                <div className="flex-1 p-4 bg-[#F7F9FB] overflow-y-auto space-y-3">
                  {selectedThread.messages.map((msg) => {
                    const isAdminMsg = msg.sender === 'admin';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isAdminMsg ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed border ${
                            isAdminMsg
                              ? 'bg-[#111827] text-white border-[#111827] rounded-br-sm'
                              : 'bg-white text-[#111827] border-slate-200 rounded-bl-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 mb-1">
                            <span
                              className={`text-[10px] font-bold inline-flex items-center gap-1 ${
                                isAdminMsg ? 'text-emerald-300' : 'text-[#16A34A]'
                              }`}
                            >
                              {isAdminMsg ? (
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                              ) : (
                                <Clock className="w-3 h-3 shrink-0" />
                              )}
                              <span>{msg.senderName}</span>
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {new Date(msg.createdAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleSendReply} className="p-3.5 bg-white border-t border-slate-200 flex items-end gap-2">
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write official Less Creation guidance reply..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#111827] outline-none focus:border-[#1DB96E] resize-none"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !replyText.trim()}
                    className="px-4 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>{isSending ? 'Sending...' : 'Reply'}</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-500">
                Select a conversation on the left to view messages and reply.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
