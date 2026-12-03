import React, { useState, useEffect, useMemo } from 'react';
import { MemberProfile, MemberTask, MemberTaskSubmission } from '../types';
import { memberService } from '../services/memberService';
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Landmark,
  Mail,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Target,
  Trash2,
  UserCheck,
  Users,
  AlertTriangle,
} from './icons/XmlIcons';

interface AdminMembersControlPanelProps {
  adminEmail?: string;
  onShowToast: (message: string, type: 'success' | 'error') => void;
}

export const AdminMembersControlPanel: React.FC<AdminMembersControlPanelProps> = ({
  adminEmail = 'advocatetiwaribaba@gmail.com',
  onShowToast,
}) => {
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [tasks, setTasks] = useState<MemberTask[]>([]);
  const [submissions, setSubmissions] = useState<MemberTaskSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  const [subTab, setSubTab] = useState<'submissions' | 'assign' | 'members'>('submissions');
  const [subFilter, setSubFilter] = useState<'all' | 'submitted' | 'approved' | 'rejected'>('all');
  const [memberSearch, setMemberSearch] = useState('');

  // Submission review feedback notes map
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  // Create Task Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Legal Awareness');
  const [targetType, setTargetType] = useState<'all' | 'specific'>('all');
  const [targetUid, setTargetUid] = useState('');
  const [rewardPoints, setRewardPoints] = useState('50');
  const [rewardLabel, setRewardLabel] = useState('50 Reward Points + Verified Recognition');
  const [seminarPerk, setSeminarPerk] = useState(
    'Priority Invitation to Less Creation Legal Awareness Seminar'
  );
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [creatingTask, setCreatingTask] = useState(false);

  useEffect(() => {
    setLoading(true);
    let loadedCount = 0;
    const markLoaded = () => {
      loadedCount += 1;
      if (loadedCount >= 2) setLoading(false);
    };

    const unsubMembers = memberService.listenAllMembersForAdmin(
      (list) => {
        setMembers(list);
        markLoaded();
      },
      () => setLoading(false)
    );

    const unsubTasks = memberService.listenAllTasksForAdmin(
      (list) => {
        setTasks(list);
        markLoaded();
      },
      () => setLoading(false)
    );

    const unsubSubs = memberService.listenAllSubmissionsForAdmin(
      (list) => {
        setSubmissions(list);
      },
      () => {}
    );

    return () => {
      unsubMembers();
      unsubTasks();
      unsubSubs();
    };
  }, []);

  const stats = useMemo(() => {
    const totalMembers = members.length;
    const activeTasks = tasks.filter((t) => t.isActive).length;
    const pendingReviews = submissions.filter((s) => s.status === 'submitted').length;
    const approvedCount = submissions.filter((s) => s.status === 'approved').length;
    return { totalMembers, activeTasks, pendingReviews, approvedCount };
  }, [members, tasks, submissions]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((s) => {
      if (subFilter !== 'all' && s.status !== subFilter) return false;
      return true;
    });
  }, [submissions, subFilter]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.memberCode.toLowerCase().includes(q) ||
        m.state.toLowerCase().includes(q) ||
        m.interest.toLowerCase().includes(q) ||
        m.education.toLowerCase().includes(q)
    );
  }, [members, memberSearch]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || description.trim().length < 5) {
      onShowToast('Please enter a task title and clear instructions.', 'error');
      return;
    }
    if (targetType === 'specific' && !targetUid) {
      onShowToast('Please choose the target member.', 'error');
      return;
    }

    const chosenMember =
      targetType === 'specific' ? members.find((m) => m.uid === targetUid) : undefined;

    setCreatingTask(true);
    try {
      await memberService.createMemberTask({
        title,
        description,
        category,
        targetType,
        targetUid: targetType === 'specific' ? targetUid : undefined,
        targetMemberName: chosenMember?.fullName,
        rewardPoints: Number(rewardPoints) || 50,
        rewardLabel,
        seminarPerk,
        dueDate: dueDate || undefined,
        createdBy: adminEmail,
      });

      setTitle('');
      setDescription('');
      setDueDate('');
      onShowToast('Task assigned and published to Member Dashboard!', 'success');
    } catch {
      onShowToast('Could not create member task.', 'error');
    } finally {
      setCreatingTask(false);
    }
  };

  const handleReviewSubmission = async (
    sub: MemberTaskSubmission,
    decision: 'approved' | 'rejected'
  ) => {
    setReviewingId(sub.id);
    try {
      const note =
        reviewNotes[sub.id] ||
        (decision === 'approved'
          ? 'Approved! Reward points credited and seminar priority updated.'
          : 'Please update your completion summary and resubmit.');
      await memberService.reviewTaskSubmission(sub, decision, note);
      onShowToast(
        decision === 'approved'
          ? `Approved! Credited +${sub.rewardPoints} pts to ${sub.memberName}.`
          : `Sent revision feedback to ${sub.memberName}.`,
        'success'
      );
    } catch {
      onShowToast('Failed to process submission review.', 'error');
    } finally {
      setReviewingId(null);
    }
  };

  const handleToggleTask = async (task: MemberTask) => {
    try {
      await memberService.toggleTaskActive(task.id, !task.isActive);
      onShowToast(`Task "${task.title}" ${!task.isActive ? 'activated' : 'paused'}.`, 'success');
    } catch {
      onShowToast('Failed to update task status.', 'error');
    }
  };

  const handleDeleteTask = async (task: MemberTask) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await memberService.deleteTask(task.id);
      onShowToast('Task removed.', 'success');
    } catch {
      onShowToast('Failed to delete task.', 'error');
    }
  };

  const jumpToAssignSpecific = (m: MemberProfile) => {
    setTargetType('specific');
    setTargetUid(m.uid);
    setSubTab('assign');
  };

  if (loading) {
    return (
      <div className="p-12 text-center rounded-2xl bg-white border border-slate-200">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#1DB96E] mb-2" />
        <p className="text-xs font-medium text-slate-500">Syncing Less Creation Members & Tasks...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 1. SUMMARY METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Joined Members
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#111827]">{stats.totalMembers}</div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#EFF6FF] border border-blue-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
            Active Tasks
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-800">{stats.activeTasks}</div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFBEB] border border-amber-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
            Pending Reviews
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-800">
            {stats.pendingReviews}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#ECFDF5] border border-emerald-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
            Rewards Granted
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800">
            {stats.approvedCount}
          </div>
        </div>
      </div>

      {/* 2. SINGLE-LINE SUB-TAB BAR */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSubTab('submissions')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
            subTab === 'submissions'
              ? 'bg-[#1DB96E] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-[#475569] hover:text-[#111827]'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>
            Task Submissions ({stats.pendingReviews > 0 ? `${stats.pendingReviews} Pending` : submissions.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('assign')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
            subTab === 'assign'
              ? 'bg-[#1DB96E] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-[#475569] hover:text-[#111827]'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Assign & Manage Tasks ({tasks.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('members')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
            subTab === 'members'
              ? 'bg-[#1DB96E] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-[#475569] hover:text-[#111827]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Registered Members ({members.length})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* SUB-TAB 1: REVIEW SUBMISSIONS & GRANT REWARDS             */}
      {/* ========================================================= */}
      {subTab === 'submissions' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['all', 'submitted', 'approved', 'rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSubFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                  subFilter === st
                    ? 'bg-[#111827] text-white'
                    : 'bg-white border border-slate-200 text-[#475569]'
                }`}
              >
                {st === 'submitted' ? 'Pending Review' : st}
              </button>
            ))}
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-white border border-slate-200 space-y-2">
              <Award className="w-8 h-8 text-[#1DB96E] mx-auto" />
              <div className="text-sm font-bold text-[#111827]">No Task Submissions Yet</div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                When members complete tasks you assign and submit them from their Member Dashboard, you can review & credit rewards here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-sm text-[#111827]">
                          {sub.memberName}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono text-[11px] font-bold text-slate-700">
                          {sub.memberCode}
                        </span>
                        <span className="text-xs text-slate-500">{sub.memberEmail}</span>
                      </div>
                      <div className="text-xs font-bold text-[#16A34A] mt-1">
                        Task: {sub.taskTitle} (+{sub.rewardPoints} Pts)
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {sub.status === 'approved' ? (
                        <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#15803D] text-[11px] font-bold whitespace-nowrap">
                          Approved & Rewarded
                        </span>
                      ) : sub.status === 'rejected' ? (
                        <span className="px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold whitespace-nowrap">
                          Revision Requested
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold whitespace-nowrap">
                          Pending Review
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-slate-400">
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-[#334155] space-y-1.5">
                    <div>
                      <strong>Completion Note:</strong> {sub.submissionNote}
                    </div>
                    {sub.proofUrl && (
                      <a
                        href={sub.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#2563EB] underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Proof Link</span>
                      </a>
                    )}
                    {sub.adminNote && (
                      <div className="pt-1 border-t border-slate-200/80 text-slate-600">
                        <strong>Admin Feedback:</strong> {sub.adminNote}
                      </div>
                    )}
                  </div>

                  {sub.status !== 'approved' && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={reviewNotes[sub.id] || ''}
                        onChange={(e) =>
                          setReviewNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        placeholder="Optional reward/feedback note for member..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] outline-none focus:border-[#1DB96E]"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={reviewingId === sub.id}
                          onClick={() => handleReviewSubmission(sub, 'approved')}
                          className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve (+{sub.rewardPoints} Pts)</span>
                        </button>
                        <button
                          type="button"
                          disabled={reviewingId === sub.id}
                          onClick={() => handleReviewSubmission(sub, 'rejected')}
                          className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-50"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Revision</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 2: CREATE & MANAGE MEMBER TASKS                   */}
      {/* ========================================================= */}
      {subTab === 'assign' && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateTask}
            className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4 text-xs"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Plus className="w-4 h-4 text-[#16A34A]" />
              <h3 className="font-display text-sm sm:text-base font-extrabold text-[#111827]">
                Assign New Task to Members
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="font-bold text-[#111827]">Task Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Share Cyber Safety 1930 Awareness Guide in Your College / Local Group"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#111827]">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none cursor-pointer"
                >
                  <option value="Legal Awareness">Legal Awareness</option>
                  <option value="Cyber Safety Drive">Cyber Safety Drive</option>
                  <option value="Community Outreach">Community Outreach</option>
                  <option value="Seminar Preparation">Seminar Preparation</option>
                  <option value="Content & Feedback">Content & Feedback</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-[#111827]">Assign To *</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value as 'all' | 'specific')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none cursor-pointer"
                >
                  <option value="all">All Registered Members</option>
                  <option value="specific">Specific Member</option>
                </select>
              </div>

              {targetType === 'specific' && (
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-[#111827]">Select Member *</label>
                  <select
                    required
                    value={targetUid}
                    onChange={(e) => setTargetUid(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none cursor-pointer"
                  >
                    <option value="">Choose a member...</option>
                    {members.map((m) => (
                      <option key={m.uid} value={m.uid}>
                        {m.fullName} ({m.memberCode}) — {m.state}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-[#111827]">Reward Points *</label>
                <input
                  type="number"
                  min={5}
                  max={5000}
                  required
                  value={rewardPoints}
                  onChange={(e) => setRewardPoints(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#111827]">Due Date (Optional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-[#111827]">Reward Highlight *</label>
                <input
                  type="text"
                  required
                  value={rewardLabel}
                  onChange={(e) => setRewardLabel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#111827]">Seminar / Legal Program Opportunity *</label>
                <input
                  type="text"
                  required
                  value={seminarPerk}
                  onChange={(e) => setSeminarPerk(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#111827]">Task Instructions *</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write clear steps for members on how to complete this task and what summary/link to submit..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={creatingTask}
              className="px-6 py-3 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{creatingTask ? 'Publishing Task...' : 'Send Task to Member Dashboard'}</span>
            </button>
          </form>

          {/* Existing Tasks List */}
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {task.category}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-blue-700">
                        {task.targetType === 'all'
                          ? 'All Members'
                          : `For: ${task.targetMemberName || task.targetUid}`}
                      </span>
                      <span className="text-[#16A34A]">+{task.rewardPoints} Pts</span>
                    </div>
                    <h4 className="font-bold text-sm text-[#111827]">{task.title}</h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                        task.isActive
                          ? 'bg-[#ECFDF5] text-[#15803D] border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {task.isActive ? 'Active (Click to Pause)' : 'Paused (Click to Activate)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(task)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Delete Task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#475569]">{task.description}</p>
                <div className="text-[11px] text-[#1E3A8A] font-semibold flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5" />
                  <span>{task.seminarPerk}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 3: REGISTERED MEMBERS DIRECTORY                   */}
      {/* ========================================================= */}
      {subTab === 'members' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search member name, state, code, education, interest..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-[#1DB96E]"
              />
            </div>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-white border border-slate-200 space-y-2">
              <Users className="w-8 h-8 text-[#1DB96E] mx-auto" />
              <div className="text-sm font-bold text-[#111827]">No Members Found</div>
              <p className="text-xs text-slate-500">
                Members who sign up via Google on /join will appear here with all their profile details.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {filteredMembers.map((m) => (
                <div
                  key={m.uid}
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {m.photoUrl ? (
                        <img
                          src={m.photoUrl}
                          alt={m.fullName}
                          className="w-11 h-11 rounded-xl object-cover border border-emerald-200 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] font-extrabold text-sm flex items-center justify-center shrink-0">
                          {m.fullName.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-[#111827]">{m.fullName}</span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono text-[11px] font-bold text-slate-700">
                            {m.memberCode}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#15803D] text-[11px] font-bold">
                            {m.rewardPoints || 0} Pts · {m.completedTasksCount || 0} Tasks
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {m.email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#1DB96E]" />
                            {m.state}
                          </span>
                          <span>Age: {m.age}</span>
                          <span>Education: {m.education}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => jumpToAssignSpecific(m)}
                      className="px-3.5 py-2 rounded-xl bg-[#ECFDF5] hover:bg-emerald-100 border border-emerald-200 text-[#15803D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-center"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Assign Task</span>
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-[#334155] space-y-1">
                    <div>
                      <strong>Interest:</strong> {m.interest}
                    </div>
                    <div>
                      <strong>Why Joining Less Creation:</strong> “{m.joiningReason}”
                    </div>
                    <div className="text-[11px] text-slate-400 flex flex-wrap gap-3 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <UserCheck className="w-3 h-3" />
                        Joined: {new Date(m.joinedAt).toLocaleDateString()}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Last Login: {new Date(m.lastLoginAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
