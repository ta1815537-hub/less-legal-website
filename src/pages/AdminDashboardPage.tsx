import React, { useState, useEffect, useCallback } from 'react';
import { AdviceThread, PageRoute } from '../types';
import {
  ArrowLeft, ShieldCheck, Lock, LogOut, RefreshCw, HelpCircle,
  Globe, Briefcase, Trash2, AlertCircle, CheckCircle2, Flame,
  Mail, Clock, UserCheck, ShieldAlert, UserPlus, MessageSquare, Award
} from '../components/icons/XmlIcons';
import {
  adminStorage,
  ContactSubmission,
  DeletionRequest
} from '../utils/adminStorage';
import { adviceChatService } from '../services/adviceChatService';
import { auth, db, googleProvider } from '../firebase';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { AdminWebsiteControlPanel } from '../components/AdminWebsiteControlPanel';
import { AdminHiringControlPanel } from '../components/AdminHiringControlPanel';
import { AdminVolunteersControlPanel } from '../components/AdminVolunteersControlPanel';
import { AdminAdviceDeskPanel } from '../components/AdminAdviceDeskPanel';
import { AdminMembersControlPanel } from '../components/AdminMembersControlPanel';

interface AdminDashboardPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

const PRIMARY_ADMIN_EMAIL = 'advocatetiwaribaba@gmail.com';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  // Real Firebase Auth + Firestore Admin Verification State (No PIN bypass)
  const [authLoading, setAuthLoading] = useState(true);
  const [adminUser, setAdminUser] = useState<FirebaseUser | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Top-level Admin Portal Tabs
  const [activeTab, setActiveTab] = useState<'website' | 'advice' | 'hiring' | 'volunteers' | 'members' | 'tickets' | 'deletions'>('website');

  // Toast State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4000);
  }, []);

  // Support Inquiries, Deletion Requests & Advice Chat Threads State
  const [tickets, setTickets] = useState<ContactSubmission[]>([]);
  const [deletions, setDeletions] = useState<DeletionRequest[]>([]);
  const [adviceThreads, setAdviceThreads] = useState<AdviceThread[]>([]);
  const [adviceLoading, setAdviceLoading] = useState(true);
  const [isSyncingQueue, setIsSyncingQueue] = useState(false);

  // Verify user against Firestore rules (`advocatetiwaribaba@gmail.com` or `admins/{uid}`)
  const verifyAdminPrivilege = useCallback(async (user: FirebaseUser): Promise<boolean> => {
    if (user.email && user.email.toLowerCase() === PRIMARY_ADMIN_EMAIL) {
      return true;
    }
    try {
      const adminDoc = await getDoc(doc(db, 'admins', user.uid));
      return adminDoc.exists();
    } catch {
      return false;
    }
  }, []);

  // Firebase Auth Listener
  useEffect(() => {
    // Clear any stale legacy bypass session keys
    try {
      localStorage.removeItem('less_admin_auth_session');
    } catch {}

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdminUser(null);
        setIsAuthorizedAdmin(false);
        setAuthLoading(false);
        return;
      }

      setAdminUser(user);
      const allowed = await verifyAdminPrivilege(user);
      setIsAuthorizedAdmin(allowed);
      setAuthLoading(false);
    });

    return () => unsubAuth();
  }, [verifyAdminPrivilege]);

  // Load Support Inquiries & Deletion Requests once verified
  const refreshQueues = useCallback(async () => {
    setIsSyncingQueue(true);
    try {
      const [loadedTickets, loadedDeletions] = await Promise.all([
        adminStorage.getContactSubmissions(),
        adminStorage.getDeletionRequestsForAdmin()
      ]);
      setTickets(loadedTickets);
      setDeletions(loadedDeletions);
    } catch (err) {
      console.error('Queue sync failed:', err);
    } finally {
      setIsSyncingQueue(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthorizedAdmin) {
      refreshQueues();
    }
  }, [isAuthorizedAdmin, refreshQueues]);

  // Live Advice Chat Desk Listener for Authorized Admin
  useEffect(() => {
    if (!isAuthorizedAdmin) {
      setAdviceThreads([]);
      setAdviceLoading(false);
      return;
    }
    setAdviceLoading(true);
    const unsub = adviceChatService.listenAllAdviceThreadsForAdmin(
      (list) => {
        setAdviceThreads(list);
        setAdviceLoading(false);
      },
      () => {
        setAdviceLoading(false);
      }
    );
    return () => unsub();
  }, [isAuthorizedAdmin]);

  // Google Sign-In Handler
  const handleGoogleLogin = async () => {
    setIsAuthenticating(true);
    setAuthError('');
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        setAdminUser(res.user);
        const allowed = await verifyAdminPrivilege(res.user);
        setIsAuthorizedAdmin(allowed);
        if (!allowed) {
          setAuthError(`Access denied for ${res.user.email || res.user.uid}. Please sign in with the authorized administrator Google account.`);
        }
      }
    } catch (err: any) {
      console.error('Google Auth error:', err);
      setAuthError(err?.message || 'Google Sign-In could not be completed. Please allow popups and try again.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {}
    setAdminUser(null);
    setIsAuthorizedAdmin(false);
    setAuthError('');
  };

  // Support Inquiry Handlers
  const handleUpdateTicketStatus = async (ticketId: string, status: ContactSubmission['status']) => {
    await adminStorage.updateContactSubmissionStatus(ticketId, status);
    setTickets(prev => prev.map(t => (t.id === ticketId || t.firestoreDocId === ticketId) ? { ...t, status } : t));
    showToast(`Ticket status updated to ${status}`, 'success');
  };

  const handleDeleteTicket = async (ticketId: string) => {
    await adminStorage.deleteContactSubmission(ticketId);
    setTickets(prev => prev.filter(t => t.id !== ticketId && t.firestoreDocId !== ticketId));
    showToast('Inquiry removed from queue', 'success');
  };

  // Account Deletion Request Handlers
  const handleUpdateDeletionStatus = async (reqId: string, status: DeletionRequest['status']) => {
    const ok = await adminStorage.updateDeletionRequestStatus(reqId, status, adminUser?.email || 'Admin');
    if (ok) {
      setDeletions(prev => prev.map(r => (r.id === reqId || r.firestoreDocId === reqId) ? { ...r, status } : r));
      showToast(`Deletion request marked as ${status}`, 'success');
    } else {
      showToast('Failed to update deletion request status', 'error');
    }
  };

  // ==========================================
  // 1. INITIALIZING AUTH CHECK
  // ==========================================
  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="mod-card px-8 py-7 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F8F0] border border-[#1DB96E]/30 flex items-center justify-center animate-pulse">
            <ShieldCheck className="w-6 h-6 text-[#16A34A]" />
          </div>
          <p className="text-xs font-mono font-semibold text-[#64748B]">Verifying Admin Session...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. UNAUTHENTICATED / ACCESS DENIED SCREEN
  // ==========================================
  if (!adminUser || !isAuthorizedAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 pb-28">
        <div className="mod-card w-full max-w-md overflow-hidden shadow-lg">
          <div className="h-1.5 w-full bg-[#1DB96E]" />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2.5">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto border ${
                adminUser
                  ? 'bg-[#FEF2F2] text-red-600 border-red-200'
                  : 'bg-[#E8F8F0] text-[#16A34A] border-[#1DB96E]/30'
              }`}>
                {adminUser ? <ShieldAlert className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
              </div>
              <h1 className="text-xl font-extrabold text-[#111827] tracking-tight">
                {adminUser ? 'Unauthorized Account' : 'Admin Control Portal'}
              </h1>
              <p className="text-xs text-[#475569] leading-relaxed">
                {adminUser
                  ? 'Signed-in Google account does not have administrator permissions.'
                  : 'Authorized administrator Google Sign-In required for content control.'}
              </p>
            </div>

            {adminUser && (
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-xs space-y-1 font-mono">
                <div className="text-[#64748B]">Signed in as:</div>
                <div className="text-[#111827] font-bold break-all">{adminUser.email}</div>
                <div className="text-[10px] text-[#64748B] break-all">UID: {adminUser.uid}</div>
              </div>
            )}

            {authError && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{authError}</span>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handleGoogleLogin}
                disabled={isAuthenticating}
                className="w-full py-3.5 px-4 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-3 transition-all cursor-pointer shadow-sm active:scale-95 disabled:opacity-50"
              >
                <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                </span>
                <span>
                  {isAuthenticating
                    ? 'Signing in with Google...'
                    : adminUser
                      ? 'Switch Authorized Google Account'
                      : 'Sign In with Google (Admin)'}
                </span>
              </button>

              {adminUser && (
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FEF2F2] hover:bg-red-100 border border-red-200 text-red-700 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out Current Account</span>
                </button>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-[#64748B]">
              <span>Less Creation Admin Security</span>
              <button onClick={() => onNavigate('home')} className="font-semibold text-[#111827] hover:text-[#16A34A] transition-colors cursor-pointer">
                ← Back to Website
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 3. AUTHORIZED FULL-SCREEN LANDSCAPE ADMIN CONTROL DASHBOARD
  // ==========================================
  const unreadAdviceCount = adviceThreads.filter((t) => t.unreadByAdmin || t.status === 'open').length;

  const navItems: Array<{
    id: typeof activeTab;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
    badgeAlert?: boolean;
  }> = [
    {
      id: 'advice',
      label: 'Advice Chat Desk',
      icon: <MessageSquare className="w-4 h-4 shrink-0" />,
      badge: unreadAdviceCount > 0 ? `${unreadAdviceCount} New` : adviceThreads.length,
      badgeAlert: unreadAdviceCount > 0,
    },
    {
      id: 'website',
      label: 'Website & Articles Hub',
      icon: <Globe className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'hiring',
      label: 'Hiring & Careers',
      icon: <Briefcase className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'volunteers',
      label: 'Volunteers (PLV)',
      icon: <UserPlus className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'members',
      label: 'Members & Tasks',
      icon: <Award className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'tickets',
      label: 'Support Inquiries',
      icon: <HelpCircle className="w-4 h-4 shrink-0" />,
      badge: tickets.length,
    },
    {
      id: 'deletions',
      label: 'Deletion Requests',
      icon: <Trash2 className="w-4 h-4 shrink-0" />,
      badge: deletions.length,
    },
  ];

  return (
    <div className="w-full min-h-[calc(100dvh-74px)] bg-[#F4F7FA] flex flex-col lg:flex-row">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-24 right-4 sm:right-6 z-50 px-4 py-3 rounded-xl border shadow-lg flex items-center gap-2.5 text-xs font-bold transition-all ${
            toast.type === 'success'
              ? 'bg-[#E8F8F0] border-[#1DB96E]/40 text-[#16A34A]'
              : 'bg-[#FEF2F2] border-red-200 text-red-700'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* LANDSCAPE / DESKTOP LEFT SIDEBAR RAIL */}
      <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 bg-white border-r border-slate-200/90 flex-col justify-between p-4 sticky top-[74px] h-[calc(100dvh-74px)]">
        <div className="space-y-4">
          {/* Compact Admin Identity Header */}
          <div className="px-2 py-2 border-b border-slate-100 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#E8F8F0] text-[#16A34A] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <span className="font-display font-extrabold text-sm text-[#111827]">
                  Admin Console
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F8F0] text-[#16A34A] text-[10px] font-bold">
                <Flame className="w-2.5 h-2.5" />
                <span>Live</span>
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] font-mono truncate pl-10">
              {adminUser.email}
            </p>
          </div>

          {/* Vertical Clean Control Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1DB96E] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#111827] hover:bg-slate-100/80'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
                        active
                          ? 'bg-white/20 text-white'
                          : item.badgeAlert
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Actions */}
        <div className="space-y-1.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={refreshQueues}
            disabled={isSyncingQueue}
            className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-xs font-bold text-[#111827] border border-slate-200 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#16A34A] ${isSyncingQueue ? 'animate-spin' : ''}`} />
            <span>Sync Queues</span>
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-[#111827] flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Site</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-2.5 py-2 rounded-xl bg-[#FEF2F2] hover:bg-red-100 text-[11px] font-bold text-red-700 border border-red-200 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE / PORTRAIT COMPACT TOP CONTROL STRIP */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-3 py-2.5 space-y-2.5 sticky top-[62px] z-30">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span className="font-display font-extrabold text-sm text-[#111827] truncate">
              Admin Console
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={refreshQueues}
              disabled={isSyncingQueue}
              className="p-1.5 rounded-lg bg-slate-100 text-[#16A34A] cursor-pointer"
              title="Sync Queues"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingQueue ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-2.5 py-1 rounded-lg bg-[#1DB96E] text-white text-[11px] font-bold whitespace-nowrap cursor-pointer"
            >
              Exit
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-lg bg-red-50 text-red-700 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#1DB96E] text-white'
                  : 'bg-slate-100 text-[#475569]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="opacity-85">({item.badge})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT FULL-SCREEN LANDSCAPE CONTENT CANVAS */}
      <div
        className={`flex-1 min-w-0 ${
          activeTab === 'advice'
            ? 'p-2 sm:p-3 lg:p-4 lg:h-[calc(100dvh-74px)] flex flex-col'
            : 'p-3 sm:p-5 lg:p-6 pb-28 space-y-5'
        }`}
      >
        {activeTab === 'website' && (
          <AdminWebsiteControlPanel
            adminEmail={adminUser.email || undefined}
            onNavigate={onNavigate}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'hiring' && (
          <AdminHiringControlPanel
            adminEmail={adminUser.email || undefined}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'volunteers' && (
          <AdminVolunteersControlPanel onShowToast={showToast} />
        )}

        {activeTab === 'members' && (
          <AdminMembersControlPanel
            adminEmail={adminUser.email || PRIMARY_ADMIN_EMAIL}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'advice' && (
          <AdminAdviceDeskPanel
            adminEmail={adminUser.email || PRIMARY_ADMIN_EMAIL}
            onShowToast={showToast}
            externalThreads={adviceThreads}
            externalLoading={adviceLoading}
          />
        )}

      {/* TAB 3: SUPPORT INQUIRIES (FIRESTORE contact_submissions) */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#111827] flex items-center gap-2 border-l-[3px] border-[#1DB96E] pl-3">
              <Mail className="w-4 h-4 text-[#16A34A]" />
              <span>Contact & Legal Support Tickets ({tickets.length})</span>
            </h2>
          </div>

          {tickets.length === 0 ? (
            <div className="mod-card p-8 text-center text-xs text-[#64748B]">
              No support inquiries found.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {tickets.map((t) => {
                const docKey = t.firestoreDocId || t.id;
                return (
                  <div
                    key={docKey}
                    className="mod-card p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-[#111827]">{t.name}</span>
                          <span className="text-xs font-mono text-[#64748B]">{t.email}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-bold uppercase whitespace-nowrap">
                            {t.status}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#475569] mt-1">
                          Subject: {t.subject} {t.category ? `(${t.category})` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#64748B]">
                        <Clock className="w-3 h-3" />
                        <span>{t.createdAt || t.timestamp}</span>
                      </div>
                    </div>

                    <p className="text-xs text-[#475569] leading-relaxed whitespace-pre-line">
                      {t.message}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(['Pending', 'In Review', 'Resolved', 'Closed'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() => handleUpdateTicketStatus(docKey, st)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                              t.status === st
                                ? 'bg-[#1DB96E] text-white'
                                : 'bg-[#F8FAFC] hover:bg-slate-100 text-[#475569] border border-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => handleDeleteTicket(docKey)}
                        className="px-3 py-1 rounded-lg bg-[#FEF2F2] hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ACCOUNT DELETION REQUESTS (FIRESTORE account_deletion_requests) */}
      {activeTab === 'deletions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#111827] flex items-center gap-2 border-l-[3px] border-[#1DB96E] pl-3">
              <UserCheck className="w-4 h-4 text-[#16A34A]" />
              <span>Play Store Account & Data Deletion Requests ({deletions.length})</span>
            </h2>
          </div>

          {deletions.length === 0 ? (
            <div className="mod-card p-8 text-center text-xs text-[#64748B]">
              No account deletion requests found.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {deletions.map((req) => {
                const docKey = req.firestoreDocId || req.id;
                return (
                  <div
                    key={docKey}
                    className="mod-card p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-[#111827] font-mono">{req.id}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-amber-800 border border-amber-200 text-[10px] font-bold uppercase whitespace-nowrap">
                            {req.appName || 'Less Legal'}
                          </span>
                          <span className="text-xs text-[#475569]">{req.email}</span>
                          {req.userId && (
                            <span className="text-[10px] font-mono text-[#475569] bg-[#F8FAFC] border border-slate-200 px-2 py-0.5 rounded">
                              UID: {req.userId}
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-bold uppercase whitespace-nowrap">
                            {req.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-1">
                          Submitted: {req.submittedAt || req.timestamp} {req.processedBy ? `• Processed by: ${req.processedBy}` : ''}
                        </div>
                      </div>
                    </div>

                    {req.reason && (
                      <p className="text-xs text-[#475569] leading-relaxed">
                        Reason: {req.reason}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {(['PENDING', 'IN PROGRESS', 'COMPLETED', 'REJECTED'] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => handleUpdateDeletionStatus(docKey, st)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                            req.status === st
                              ? 'bg-[#1DB96E] text-white'
                              : 'bg-[#F8FAFC] hover:bg-slate-100 text-[#475569] border border-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
};
