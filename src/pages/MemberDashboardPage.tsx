import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { MemberProfile, MemberTask, MemberTaskSubmission, PageRoute } from '../types';
import { memberService } from '../services/memberService';
import { useLanguage } from '../context/LanguageContext';
import {
  Award,
  BadgeCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Flame,
  Landmark,
  LogOut,
  MapPin,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  Target,
  UserCheck,
  Users,
  AlertTriangle,
  ArrowRight,
  Lock,
} from '../components/icons/XmlIcons';

interface MemberDashboardPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
  welcomeMode?: 'new' | 'returning';
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export const MemberDashboardPage: React.FC<MemberDashboardPageProps> = ({
  onNavigate,
  welcomeMode,
}) => {
  const { pick } = useLanguage();

  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState('');

  const [member, setMember] = useState<MemberProfile | null>(null);
  const [memberLoading, setMemberLoading] = useState(true);
  const [bannerMode, setBannerMode] = useState<'new' | 'returning'>(welcomeMode || 'returning');

  const [tasks, setTasks] = useState<MemberTask[]>([]);
  const [submissions, setSubmissions] = useState<MemberTaskSubmission[]>([]);

  const [dashboardTab, setDashboardTab] = useState<'tasks' | 'rewards' | 'profile'>('tasks');
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'submitted' | 'approved'>('all');

  // Task completion modal/inline state
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [submissionNote, setSubmissionNote] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [submittingTaskId, setSubmittingTaskId] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Profile edit state
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editState, setEditState] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editEducation, setEditEducation] = useState('');
  const [editInterest, setEditInterest] = useState('');
  const [editReason, setEditReason] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setActionToast({ msg, type });
    setTimeout(() => {
      setActionToast((prev) => (prev?.msg === msg ? null : prev));
    }, 4000);
  };

  useEffect(() => {
    document.title = 'Member Dashboard — Less Creation & Less Legal';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (welcomeMode) {
      setBannerMode(welcomeMode);
    }
  }, [welcomeMode]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setMember(null);
        setMemberLoading(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authUser) return;
    setMemberLoading(true);
    let active = true;

    const unsubProfile = memberService.listenMemberProfile(
      authUser.uid,
      (prof) => {
        if (!active) return;
        setMember(prof);
        setMemberLoading(false);
        if (prof) {
          setEditName(prof.fullName);
          setEditState(prof.state);
          setEditAge(String(prof.age));
          setEditEducation(prof.education);
          setEditInterest(prof.interest);
          setEditReason(prof.joiningReason);
          if (!welcomeMode) {
            const joinedMs = new Date(prof.joinedAt).getTime();
            const isBrandNew = Date.now() - joinedMs < 2 * 60 * 1000;
            setBannerMode(isBrandNew ? 'new' : 'returning');
          }
        }
      },
      () => {
        if (active) setMemberLoading(false);
      }
    );

    const unsubTasks = memberService.listenTasksForMember(authUser.uid, (list) => {
      if (active) setTasks(list);
    });

    const unsubSubs = memberService.listenSubmissionsForMember(authUser.uid, (list) => {
      if (active) setSubmissions(list);
    });

    return () => {
      active = false;
      unsubProfile();
      unsubTasks();
      unsubSubs();
    };
  }, [authUser, welcomeMode]);

  const submissionByTaskId = useMemo(() => {
    const map = new Map<string, MemberTaskSubmission>();
    submissions.forEach((s) => map.set(s.taskId, s));
    return map;
  }, [submissions]);

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const sub = submissionByTaskId.get(task.id);
      // Keep inactive tasks only if the member already submitted/completed them
      if (!task.isActive && !sub) return false;

      if (taskFilter === 'pending') return !sub || sub.status === 'rejected';
      if (taskFilter === 'submitted') return sub?.status === 'submitted';
      if (taskFilter === 'approved') return sub?.status === 'approved';
      return true;
    });
  }, [tasks, submissionByTaskId, taskFilter]);

  const taskCounts = useMemo(() => {
    let activeOpen = 0;
    let underReview = 0;
    let approved = 0;
    tasks.forEach((t) => {
      const sub = submissionByTaskId.get(t.id);
      if (sub?.status === 'approved') approved += 1;
      else if (sub?.status === 'submitted') underReview += 1;
      else if (t.isActive) activeOpen += 1;
    });
    return { activeOpen, underReview, approved };
  }, [tasks, submissionByTaskId]);

  const approvedSubmissions = useMemo(
    () => submissions.filter((s) => s.status === 'approved'),
    [submissions]
  );

  const handleGoogleLogin = async () => {
    setIsAuthenticating(true);
    setAuthError('');
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        const existing = await memberService.getMemberByUid(res.user.uid);
        if (existing) {
          await memberService.touchReturningLogin(existing, res.user);
          setBannerMode('returning');
        } else {
          onNavigate('join', { option: 'member' });
        }
      }
    } catch (err: any) {
      setAuthError(
        err?.message ||
          pick(
            'Could not complete Google Sign-In. Please allow popups and try again.',
            'Google साइन-इन पूरा नहीं हो सका। कृपया पॉपअप अनुमति दें और पुनः प्रयास करें।',
            'Google সাইন-ইন সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
          )
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      onNavigate('join', { option: 'member' });
    } catch {}
  };

  const openTaskForm = (task: MemberTask) => {
    const existing = submissionByTaskId.get(task.id);
    if (activeTaskId === task.id) {
      setActiveTaskId(null);
      return;
    }
    setActiveTaskId(task.id);
    setSubmissionNote(existing?.submissionNote || '');
    setProofUrl(existing?.proofUrl || '');
  };

  const handleSubmitTask = async (e: React.FormEvent, task: MemberTask) => {
    e.preventDefault();
    if (!member) return;
    if (submissionNote.trim().length < 5) {
      showToast(
        pick(
          'Please write at least 5 characters explaining what you completed.',
          'कृपया कम से कम 5 अक्षरों में लिखें कि आपने टास्क कैसे पूरा किया।',
          'অনুগ্রহ করে আপনি কী সম্পন্ন করেছেন তা সংক্ষেপে লিখুন।'
        ),
        'error'
      );
      return;
    }

    setSubmittingTaskId(task.id);
    try {
      await memberService.submitTaskCompletion(member, task, submissionNote, proofUrl);
      setActiveTaskId(null);
      setSubmissionNote('');
      setProofUrl('');
      showToast(
        pick(
          'Task submitted! Admin will verify and credit your reward points.',
          'टास्क सफलतापूर्वक सबमिट हो गया! एडमिन सत्यापन के बाद रिवॉर्ड पॉइंट्स जुड़ जाएंगे।',
          'টাস্ক জমা হয়েছে! অ্যাডমিন যাচাইয়ের পর রিওয়ার্ড যুক্ত হবে।'
        ),
        'success'
      );
    } catch {
      showToast(
        pick(
          'Unable to submit task right now. Please try again.',
          'अभी टास्क सबमिट नहीं हो सका। कृपया पुनः प्रयास करें।',
          'টাস্ক জমা দেওয়া যায়নি। আবার চেষ্টা করুন।'
        ),
        'error'
      );
    } finally {
      setSubmittingTaskId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setSavingProfile(true);
    try {
      await memberService.updateOwnProfile(member.uid, {
        fullName: editName,
        state: editState,
        age: Number(editAge),
        education: editEducation,
        interest: editInterest,
        joiningReason: editReason,
      });
      setEditingProfile(false);
      showToast(
        pick('Member profile updated!', 'आपकी मेंबर प्रोफ़ाइल अपडेट हो गई!', 'প্রোফাইল আপডেট হয়েছে!'),
        'success'
      );
    } catch {
      showToast(
        pick('Could not update profile.', 'प्रोफ़ाइल अपडेट नहीं हो सकी।', 'প্রোফাইল আপডেট করা যায়নি।'),
        'error'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // 1. LOADING STATE
  if (!authReady || (authUser && memberLoading)) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 pb-24">
        <div className="rounded-2xl bg-white border border-slate-200 px-8 py-7 shadow-sm flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center">
            <RefreshCw className="w-6 h-6 text-[#16A34A] animate-spin" />
          </div>
          <p className="text-xs font-bold text-[#475569]">
            {pick('Loading your Member Dashboard...', 'आपका मेंबर डैशबोर्ड लोड हो रहा है...', 'মেম্বার ড্যাশবোর্ড লোড হচ্ছে...')}
          </p>
        </div>
      </div>
    );
  }

  // 2. NOT SIGNED IN OR NOT REGISTERED YET GATE
  if (!authUser || !member) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 pb-28">
        <div className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_-14px_rgba(15,23,42,0.1)] overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#1DB96E] via-[#0D9488] to-[#2563EB]" />
          <div className="p-6 sm:p-9 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111827]">
                {authUser && !member
                  ? pick(
                      'Complete Member Onboarding First',
                      'पहले मेंबर प्रोफ़ाइल पूरी करें',
                      'প্রথমে মেম্বার প্রোফাইল সম্পূর্ণ করুন'
                    )
                  : pick(
                      'Less Creation Member Dashboard',
                      'लेस क्रिएशन मेंबर डैशबोर्ड',
                      'লেস ক্রিয়েশন মেম্বার ড্যাশবোর্ড'
                    )}
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-lg mx-auto">
                {authUser && !member
                  ? pick(
                      `Signed in as ${authUser.email}. Fill in your Name, State, Age, Education, Interest & Joining Reason on the Join page to activate your Member Dashboard.`,
                      `${authUser.email} से साइन इन हैं। अपना मेंबर डैशबोर्ड चालू करने के लिए Join पेज पर नाम, राज्य, उम्र, शिक्षा, रुचि और जुड़ने का कारण भरें।`,
                      `${authUser.email} দিয়ে সাইন ইন করা আছে। ড্যাশবোর্ড চালু করতে Join পেজে আপনার তথ্য পূরণ করুন।`
                    )
                  : pick(
                      'Sign in with the Google account you used to join Less Creation. Returning members are welcomed straight into their personal dashboard with assigned tasks, rewards, and seminar updates.',
                      'अपने रजिस्टर्ड Google अकाउंट से साइन इन करें। पुराने मेंबर्स का सीधा स्वागत कर उन्हें उनके टास्क, रिवॉर्ड्स और सेमिनार डैशबोर्ड पर ले जाया जाता है।',
                      'আপনার রেজিস্টার্ড Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন এবং টাস্ক, রিওয়ার্ড ও সেমিনার ড্যাশবোর্ড দেখুন।'
                    )}
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 text-left">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{authError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {!authUser ? (
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isAuthenticating}
                  className="px-6 py-3.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap shadow-sm transition-all active:scale-95 disabled:opacity-50"
                >
                  <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                  </span>
                  <span>
                    {isAuthenticating
                      ? pick('Signing in...', 'साइन इन हो रहा है...', 'সাইন ইন হচ্ছে...')
                      : pick('Continue with Google', 'Google से साइन इन करें', 'Google দিয়ে চালিয়ে যান')}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('join', { option: 'member' })}
                  className="px-6 py-3.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm transition-all"
                >
                  <span>{pick('Complete Member Form', 'मेंबर फॉर्म भरें', 'মেম্বার ফর্ম পূরণ করুন')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigate('join', { option: 'member' })}
                className="px-5 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#111827] font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
              >
                {pick('Go to Join Page', 'Join पेज पर जाएं', 'Join পেজে যান')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. AUTHENTICATED MEMBER DASHBOARD
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-28 space-y-6 text-[#111827]">
      {/* Floating Toast */}
      <AnimatePresence>
        {actionToast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`fixed bottom-24 right-4 sm:right-6 z-50 px-4 py-3 rounded-xl border shadow-lg flex items-center gap-2 text-xs font-bold ${
              actionToast.type === 'success'
                ? 'bg-[#ECFDF5] border-emerald-300 text-[#15803D]'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {actionToast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{actionToast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. WELCOME / WELCOME BACK MEMBER HERO HEADER */}
      <section className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_18px_46px_-14px_rgba(15,23,42,0.08)] overflow-hidden p-5 sm:p-7">
        <div className="absolute top-0 inset-x-0 h-[4px] bg-gradient-to-r from-[#1DB96E] via-[#0D9488] to-[#2563EB]" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            {member.photoUrl ? (
              <img
                src={member.photoUrl}
                alt={member.fullName}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-[#1DB96E]/30 shrink-0 shadow-xs"
              />
            ) : (
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#1DB96E] to-[#0D9488] text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0">
                {member.fullName.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap text-xs font-bold text-[#16A34A]">
                <BadgeCheck className="w-4 h-4 shrink-0" />
                <span>
                  {bannerMode === 'new'
                    ? pick('Membership Activated', 'सदस्यता सक्रिय हो गई', 'সদস্যপদ সক্রিয় হয়েছে')
                    : pick('Verified Returning Member', 'वेरिफाइड मेंबर पोर्टल', 'যাচাইকৃত সদস্য পোর্টাল')}
                </span>
                <span className="text-slate-300">·</span>
                <span className="font-mono text-[#111827]">{member.memberCode}</span>
              </div>

              <h1 className="font-display text-xl sm:text-2xl lg:text-[1.75rem] font-extrabold text-[#111827] tracking-tight">
                {bannerMode === 'new'
                  ? pick(
                      `Welcome to Less Creation, ${member.fullName}!`,
                      `Less Creation में आपका स्वागत है, ${member.fullName}!`,
                      `Less Creation-এ স্বাগতম, ${member.fullName}!`
                    )
                  : pick(
                      `Welcome Back, ${member.fullName}!`,
                      `वापसी पर स्वागत है, ${member.fullName}!`,
                      `ফিরে আসায় স্বাগতম, ${member.fullName}!`
                    )}
              </h1>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                <span>{member.email}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1DB96E]" />
                  <span>{member.state}</span>
                </span>
                <span>·</span>
                <span>{member.education}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('join')}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#111827] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>{pick('Join Hub', 'Join पेज', 'Join পেজ')}</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 rounded-xl bg-[#FEF2F2] hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{pick('Sign Out', 'साइन आउट', 'সাইন আউট')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. SEMINAR & LEGAL PROGRAM REWARD OPPORTUNITY SHOWCASE */}
      <section className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#ECFDF5] via-white to-[#EFF6FF] border border-emerald-200/80 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#1DB96E] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_rgba(29,185,110,0.3)]">
              <Landmark className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-[#16A34A] uppercase tracking-wider">
                {pick(
                  'Member Rewards & Seminar Access',
                  'मेंबर रिवॉर्ड्स और सेमिनार अवसर',
                  'মেম্বার রিওয়ার্ড ও সেমিনার সুযোগ'
                )}
              </div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111827]">
                {pick(
                  'Complete Admin Tasks → Earn Rewards & Join Legal Seminars',
                  'एडमिन के टास्क पूरे करें → रिवॉर्ड पाएं और सेमिनार / लीगल प्रोग्राम में शामिल हों',
                  'অ্যাডমিনের টাস্ক সম্পন্ন করুন → রিওয়ার্ড পান এবং লিগ্যাল সেমিনারে অংশ নিন'
                )}
              </h2>
              <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed max-w-3xl">
                {pick(
                  'Here you will receive official awareness and community tasks assigned by the Less Creation Admin team. On completing each task, you earn verified Reward Points, recognition badges, and exclusive opportunities to participate in Less Creation Legal Seminars, Workshops, and Awareness Programs.',
                  'यहां आपको Less Creation एडमिन टीम की तरफ से नए टास्क भेजे जाएंगे। जब आप कोई टास्क पूरा करते हैं, तो आपको रिवॉर्ड पॉइंट्स व सर्टिफिकेट बैज दिया जाएगा और आने वाले सेमिनार व लीगल अवेयरनेस प्रोग्राम में शामिल होने का विशेष मौका मिलेगा।',
                  'এখানে অ্যাডমিন টিম থেকে আপনার জন্য টাস্ক পাঠানো হবে। প্রতিটি টাস্ক সম্পন্ন করলে আপনি রিওয়ার্ড পয়েন্ট, ব্যাজ এবং আমাদের সেমিনার ও আইনি প্রোগ্রামে অংশ নেওয়ার সুযোগ পাবেন।'
                )}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs font-bold text-[#15803D] whitespace-nowrap self-start md:self-center">
            <Calendar className="w-4 h-4 text-[#1DB96E] shrink-0" />
            <span>
              {pick('Seminar Status: Eligible', 'सेमिनार पात्रता: सक्रिय', 'সেমিনার যোগ্যতা: সক্রিয়')}
            </span>
          </div>
        </div>
      </section>

      {/* 3. FOUR COMPACT METRIC CARDS */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>{pick('Reward Points', 'कुल रिवॉर्ड पॉइंट्स', 'মোট রিওয়ার্ড পয়েন্ট')}</span>
            <Award className="w-4 h-4 text-[#1DB96E]" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tabular-nums">
            {member.rewardPoints || 0}
          </div>
          <div className="text-[11px] text-[#16A34A] font-semibold">
            {pick('Verified by Admin', 'एडमिन द्वारा सत्यापित', 'অ্যাডমিন যাচাইকৃত')}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>{pick('Tasks Completed', 'पूर्ण किए गए टास्क', 'সম্পন্ন টাস্ক')}</span>
            <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tabular-nums">
            {member.completedTasksCount || 0}
          </div>
          <div className="text-[11px] text-[#475569] font-medium">
            {pick('Approved submissions', 'स्वीकृत टास्क', 'অনুমোদিত জমা')}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>{pick('Active Tasks', 'सक्रिय टास्क', 'সক্রিয় টাস্ক')}</span>
            <Target className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tabular-nums">
            {taskCounts.activeOpen}
          </div>
          <div className="text-[11px] text-[#475569] font-medium">
            {taskCounts.underReview > 0
              ? pick(`${taskCounts.underReview} under review`, `${taskCounts.underReview} समीक्षा में`, `${taskCounts.underReview}টি পর্যালোচনায়`)
              : pick('Ready to complete', 'पूरा करने के लिए तैयार', 'সম্পন্ন করার জন্য প্রস্তুত')}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
            <span>{pick('Earned Badges', 'अर्जित बैज', 'অর্জিত ব্যাজ')}</span>
            <Star className="w-4 h-4 text-[#4F46E5]" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tabular-nums">
            {(member.badges || ['Founding Member']).length}
          </div>
          <div className="text-[11px] text-[#475569] font-medium truncate">
            {(member.badges || ['Founding Member'])[0]}
          </div>
        </div>
      </section>

      {/* 4. SINGLE-LINE DASHBOARD SECTION SWITCHER */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setDashboardTab('tasks')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
            dashboardTab === 'tasks'
              ? 'bg-[#1DB96E] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-[#475569] hover:text-[#111827]'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>{pick(`Assigned Tasks (${tasks.length})`, `दिए गए टास्क (${tasks.length})`, `টাস্ক সমূহ (${tasks.length})`)}</span>
        </button>

        <button
          type="button"
          onClick={() => setDashboardTab('rewards')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
            dashboardTab === 'rewards'
              ? 'bg-[#1DB96E] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-[#475569] hover:text-[#111827]'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{pick('Rewards & Seminars', 'रिवॉर्ड्स व सेमिनार', 'রিওয়ার্ড ও সেমিনার')}</span>
        </button>

        <button
          type="button"
          onClick={() => setDashboardTab('profile')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
            dashboardTab === 'profile'
              ? 'bg-[#1DB96E] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-[#475569] hover:text-[#111827]'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>{pick('My Member Profile', 'मेरी मेंबर प्रोफ़ाइल', 'আমার প্রোফাইল')}</span>
        </button>
      </div>

      {/* 5. TAB CONTENT */}
      {dashboardTab === 'tasks' && (
        <section className="space-y-4">
          {/* Task Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: pick('All Tasks', 'सभी टास्क', 'সব টাস্ক') },
                { id: 'pending', label: pick('Pending Action', 'बाकी टास्क', 'বাকি টাস্ক') },
                { id: 'submitted', label: pick('Under Review', 'समीक्षा में', 'পর্যালোচনায়') },
                { id: 'approved', label: pick('Rewarded', 'रिवॉर्ड प्राप्त', 'রিওয়ার্ড প্রাপ্ত') },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTaskFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  taskFilter === f.id
                    ? 'bg-[#111827] text-white'
                    : 'bg-white border border-slate-200 text-[#475569] hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {visibleTasks.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200/90 p-8 sm:p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] flex items-center justify-center mx-auto">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-display text-base font-extrabold text-[#111827]">
                {tasks.length === 0
                  ? pick(
                      'No Tasks Assigned by Admin Yet',
                      'अभी एडमिन द्वारा कोई टास्क नहीं भेजा गया है',
                      'অ্যাডমিন এখনও কোনো টাস্ক পাঠাননি'
                    )
                  : pick(
                      'No Tasks Match This Filter',
                      'इस फ़िल्टर में कोई टास्क नहीं मिला',
                      'এই ফিল্টারে কোনো টাস্ক নেই'
                    )}
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
                {pick(
                  'As soon as the Less Creation Admin assigns a task for members, it will appear right here with reward points and Seminar / Legal Program eligibility details.',
                  'जैसे ही एडमिन मेंबर्स के लिए कोई टास्क भेजेंगे, वह यहीं रिवॉर्ड पॉइंट्स और सेमिनार अवसर की जानकारी के साथ दिखेगा।',
                  'অ্যাডমিন নতুন টাস্ক পাঠানোর সাথে সাথেই তা রিওয়ার্ড ও সেমিনার সুবিধাসহ এখানে দেখা যাবে।'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {visibleTasks.map((task) => {
                const sub = submissionByTaskId.get(task.id);
                const isEditingThis = activeTaskId === task.id;
                const status = sub?.status;

                return (
                  <div
                    key={task.id}
                    className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4"
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-[#334155]">
                            {task.category}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-[#EFF6FF] text-[#1D4ED8]">
                            {task.targetType === 'specific'
                              ? pick('Assigned to You', 'विशेष आपके लिए', 'আপনার জন্য নির্ধারিত')
                              : pick('All Members', 'सभी मेंबर्स', 'সকল মেম্বার')}
                          </span>
                          {task.dueDate && (
                            <span className="inline-flex items-center gap-1 text-[#64748B]">
                              <Clock className="w-3 h-3" />
                              <span>Due: {task.dueDate}</span>
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-base sm:text-lg font-extrabold text-[#111827]">
                          {task.title}
                        </h3>
                      </div>

                      {/* Status Badge */}
                      <div className="shrink-0">
                        {status === 'approved' ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#15803D] text-xs font-bold whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E]" />
                            <span>{pick('Completed & Rewarded', 'पूर्ण व रिवॉर्ड प्राप्त', 'সম্পন্ন ও পুরস্কৃত')}</span>
                          </span>
                        ) : status === 'submitted' ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFFBEB] border border-amber-200 text-amber-800 text-xs font-bold whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>{pick('Under Admin Review', 'एडमिन समीक्षा में', 'অ্যাডমিন পর্যালোচনায়')}</span>
                          </span>
                        ) : status === 'rejected' ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold whitespace-nowrap">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{pick('Revision Requested', 'सुधार आवश्यक', 'সংশোধন প্রয়োজন')}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] text-xs font-bold whitespace-nowrap">
                            <Flame className="w-3.5 h-3.5" />
                            <span>{pick('Active Task', 'सक्रिय टास्क', 'সক্রিয় টাস্ক')}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed whitespace-pre-line">
                      {task.description}
                    </p>

                    {/* Reward & Seminar Perk Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs">
                      <div className="flex items-center gap-2 font-bold text-[#15803D]">
                        <Award className="w-4 h-4 text-[#1DB96E] shrink-0" />
                        <span>
                          +{task.rewardPoints} Pts · {task.rewardLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold text-[#1E3A8A]">
                        <Landmark className="w-4 h-4 text-[#2563EB] shrink-0" />
                        <span>{task.seminarPerk}</span>
                      </div>
                    </div>

                    {/* Existing Submission Info */}
                    {sub && (
                      <div
                        className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                          sub.status === 'approved'
                            ? 'bg-[#ECFDF5]/70 border-emerald-200 text-[#14532D]'
                            : sub.status === 'rejected'
                              ? 'bg-red-50/70 border-red-200 text-red-900'
                              : 'bg-amber-50/70 border-amber-200 text-amber-900'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between gap-2 flex-wrap">
                          <span>{pick('Your Submission:', 'आपका सबमिशन:', 'আপনার জমা:')}</span>
                          <span className="font-mono text-[11px] opacity-80">
                            {new Date(sub.submittedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="leading-relaxed">{sub.submissionNote}</p>
                        {sub.proofUrl && (
                          <a
                            href={sub.proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>{pick('View Attached Link', 'लिंक देखें', 'লিঙ্ক দেখুন')}</span>
                          </a>
                        )}
                        {sub.adminNote && (
                          <div className="pt-1.5 mt-1.5 border-t border-black/10 font-semibold">
                            Admin Note: {sub.adminNote}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Button or Inline Submission Form */}
                    {status !== 'approved' && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openTaskForm(task)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                              isEditingThis
                                ? 'bg-slate-200 text-[#111827]'
                                : 'bg-[#1DB96E] hover:bg-[#16A34A] text-white shadow-xs'
                            }`}
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>
                              {isEditingThis
                                ? pick('Cancel', 'रद्द करें', 'বাতিল করুন')
                                : sub
                                  ? pick('Update Submission', 'सबमिशन अपडेट करें', 'জমা আপডেট করুন')
                                  : pick('Complete & Submit Task', 'टास्क पूरा कर सबमिट करें', 'টাস্ক সম্পন্ন ও জমা দিন')}
                            </span>
                          </button>
                        </div>

                        {isEditingThis && (
                          <form
                            onSubmit={(e) => handleSubmitTask(e, task)}
                            className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3"
                          >
                            <div className="space-y-1">
                              <label className="block text-xs font-bold text-[#111827]">
                                {pick(
                                  'Completion Summary (What did you do?) *',
                                  'टास्क पूर्ण करने का विवरण लिखें *',
                                  'টাস্ক সম্পন্নের বিবরণ লিখুন *'
                                )}
                              </label>
                              <textarea
                                rows={3}
                                required
                                value={submissionNote}
                                onChange={(e) => setSubmissionNote(e.target.value)}
                                placeholder={pick(
                                  'Describe how you completed this task, people reached, or key outcome...',
                                  'लिखें कि आपने यह टास्क कैसे पूरा किया और कितने लोगों तक पहुँचे...',
                                  'আপনি কীভাবে এই টাস্কটি সম্পন্ন করেছেন তা সংক্ষেপে লিখুন...'
                                )}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-[#111827] focus:outline-none focus:border-[#1DB96E]"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="block text-xs font-bold text-[#111827]">
                                {pick(
                                  'Optional Proof / Drive / Post Link',
                                  'प्रूफ / फोटो / पोस्ट लिंक (वैकल्पिक)',
                                  'প্রমাণ / লিঙ্ক (ঐচ্ছিক)'
                                )}
                              </label>
                              <input
                                type="url"
                                value={proofUrl}
                                onChange={(e) => setProofUrl(e.target.value)}
                                placeholder="https://..."
                                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-[#111827] focus:outline-none focus:border-[#1DB96E]"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={submittingTaskId === task.id}
                              className="px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>
                                {submittingTaskId === task.id
                                  ? pick('Submitting...', 'सबमिट हो रहा है...', 'জমা হচ্ছে...')
                                  : pick('Submit for Reward Approval', 'रिवॉर्ड के लिए सबमिट करें', 'রিওয়ার্ডের জন্য জমা দিন')}
                              </span>
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {dashboardTab === 'rewards' && (
        <section className="space-y-5">
          {/* Earned Badges */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#111827]">
              {pick('Your Badges & Seminar Recognition', 'आपके बैज व सेमिनार सम्मान', 'আপনার ব্যাজ ও সেমিনার স্বীকৃতি')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(
                [
                  {
                    name: 'Founding Member',
                    unlocked: true,
                    desc: pick('Joined Less Creation Member Network', 'Less Creation नेटवर्क से जुड़े', 'Less Creation-এ যুক্ত হয়েছেন'),
                  },
                  {
                    name: 'Task Achiever',
                    unlocked: (member.completedTasksCount || 0) >= 1,
                    desc: pick('Complete at least 1 Admin Task', 'कम से कम 1 टास्क पूरा करें', 'অন্তত ১টি টাস্ক সম্পূর্ণ করুন'),
                  },
                  {
                    name: 'Seminar Delegate',
                    unlocked: (member.completedTasksCount || 0) >= 3,
                    desc: pick('Complete 3 Tasks for Priority Seminar Pass', '3 टास्क पूरे कर सेमिनार पास अनलॉक करें', '৩টি টাস্ক সম্পন্ন করে সেমিনার পাস পান'),
                  },
                  {
                    name: 'Legal Champion',
                    unlocked: (member.rewardPoints || 0) >= 200,
                    desc: pick('Earn 200+ Reward Points', '200+ रिवॉर्ड पॉइंट्स अर्जित करें', '২০০+ রিওয়ার্ড পয়েন্ট অর্জন করুন'),
                  },
                ] as const
              ).map((b) => (
                <div
                  key={b.name}
                  className={`p-4 rounded-xl border space-y-1.5 ${
                    b.unlocked
                      ? 'bg-[#ECFDF5] border-emerald-200 text-[#111827]'
                      : 'bg-slate-50 border-slate-200 text-slate-500 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Award className={`w-5 h-5 ${b.unlocked ? 'text-[#1DB96E]' : 'text-slate-400'}`} />
                    <span className="text-[10px] font-bold uppercase">
                      {b.unlocked ? pick('Unlocked', 'अनलॉक्ड', 'আনলকড') : pick('Locked', 'लॉक्ड', 'লকড')}
                    </span>
                  </div>
                  <div className="font-bold text-xs sm:text-sm">{b.name}</div>
                  <div className="text-[11px] leading-snug">{b.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Credited Rewards History */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#111827]">
              {pick('Approved Rewards History', 'स्वीकृत रिवॉर्ड इतिहास', 'অনুমোদিত রিওয়ার্ড ইতিহাস')}
            </h3>
            {approvedSubmissions.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                {pick(
                  'Complete an assigned task and get it verified by Admin to see your credited rewards here.',
                  'एडमिन द्वारा टास्क सत्यापित होते ही आपके रिवॉर्ड पॉइंट्स का विवरण यहां दिखेगा।',
                  'অ্যাডমিন টাস্ক অনুমোদন করলে আপনার রিওয়ার্ড বিবরণ এখানে দেখা যাবে।'
                )}
              </p>
            ) : (
              <div className="space-y-2.5">
                {approvedSubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#111827]">{sub.taskTitle}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {sub.rewardLabel} · {sub.reviewedAt ? new Date(sub.reviewedAt).toLocaleDateString() : ''}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#15803D] font-extrabold whitespace-nowrap self-start sm:self-center">
                      +{sub.rewardPoints} Pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {dashboardTab === 'profile' && (
        <section className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-[#111827]">
                {pick('Registered Member Details', 'पंजीकृत मेंबर विवरण', 'নিবন্ধিত মেম্বার বিবরণ')}
              </h3>
              <p className="text-xs text-[#64748B]">
                {pick(
                  'Your Google account is linked with this Less Creation Member ID.',
                  'आपका Google अकाउंट इस मेंबर आईडी से जुड़ा हुआ है।',
                  'আপনার Google অ্যাকাউন্ট এই মেম্বার আইডির সাথে যুক্ত।'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingProfile(!editingProfile)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#111827] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editingProfile ? pick('Cancel', 'रद्द करें', 'বাতিল') : pick('Edit Info', 'संपादित करें', 'সম্পাদনা')}</span>
            </button>
          </div>

          {!editingProfile ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="text-[#64748B] font-semibold">Name</div>
                <div className="font-bold text-[#111827] mt-0.5 text-sm">{member.fullName}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="text-[#64748B] font-semibold">State</div>
                <div className="font-bold text-[#111827] mt-0.5 text-sm">{member.state}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="text-[#64748B] font-semibold">Age</div>
                <div className="font-bold text-[#111827] mt-0.5 text-sm">{member.age} Years</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="text-[#64748B] font-semibold">Education</div>
                <div className="font-bold text-[#111827] mt-0.5 text-sm">{member.education}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="text-[#64748B] font-semibold">Interest</div>
                <div className="font-bold text-[#111827] mt-0.5 text-sm">{member.interest}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="text-[#64748B] font-semibold">Google Email</div>
                <div className="font-bold text-[#111827] mt-0.5 text-sm break-all">{member.email}</div>
              </div>
              <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
                <div className="text-[#64748B] font-semibold">Why You Joined Less Creation</div>
                <div className="text-[#111827] mt-1 text-xs sm:text-sm leading-relaxed">
                  {member.joiningReason}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#111827]">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#111827]">State *</label>
                  <select
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#111827]">Age *</label>
                  <input
                    type="number"
                    min={13}
                    max={100}
                    required
                    value={editAge}
                    onChange={(e) => setEditAge(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#111827]">Education *</label>
                  <input
                    type="text"
                    required
                    value={editEducation}
                    onChange={(e) => setEditEducation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-[#111827]">Area of Interest *</label>
                  <input
                    type="text"
                    required
                    value={editInterest}
                    onChange={(e) => setEditInterest(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-[#111827]">Why Joining Less Creation *</label>
                <textarea
                  rows={3}
                  required
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:bg-white focus:border-[#1DB96E] outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}
        </section>
      )}
    </div>
  );
};
