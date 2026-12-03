import { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { AdviceChatMessage, AdviceImpactStats, AdviceThread, AdviceTopic } from '../types';
import { getTodayDateKey, sanitizeText } from '../utils/security';

export const ADVICE_THREADS_COLLECTION = 'advice_threads';
export const PUBLIC_COUNTERS_COLLECTION = 'public_counters';
export const ADVICE_STATS_DOC_ID = 'advice_stats';
export const DAILY_USER_MESSAGE_LIMIT = 15;
export const MAX_MESSAGES_PER_THREAD = 30;
export const MESSAGE_COOLDOWN_SECONDS = 10;

export const STATS_BASE_ANCHOR_ISO = '2026-12-01T00:00:00.000Z';
export const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * Calculates +1 increment for every 3 calendar days elapsed from the anchor date (2026-12-01).
 * Completely quota-free & deterministic across all client devices.
 */
export function calculateThreeDayIncrement(now = Date.now()): number {
  const anchorMs = new Date(STATS_BASE_ANCHOR_ISO).getTime();
  const elapsed = Math.max(0, now - anchorMs);
  return Math.floor(elapsed / THREE_DAYS_MS);
}

export const DEFAULT_ADVICE_IMPACT_STATS: AdviceImpactStats = {
  totalMessages: 877,
  usersAdvised: 652,
  happyUsers: 590,
  feedbackCount: 0,
};

const STATS_CACHE_KEY = 'lc_public_advice_stats_cache_v3';
const STATS_FETCH_TS_KEY = 'lc_public_advice_stats_ts_v3';
const STATS_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes TTL for public visitors to preserve Firestore free-tier quota

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function verifyAdviceConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

/**
 * Normalizes stats by applying:
 * 1. Base numbers: 877 (Box 1), 652 (Box 2), 590 (Box 3)
 * 2. Automated +1 every 3 days from anchor (2026-12-01) across ALL 3 numbers
 * 3. Citizen advice feedback count (+1 across ALL 3 numbers for every feedback submitted)
 * 4. Any additional live message/advice activity
 */
function normalizeImpactStats(raw?: Partial<AdviceImpactStats> | null): AdviceImpactStats {
  const threeDayAuto = calculateThreeDayIncrement();
  const feedbackBonus = Math.max(0, Math.floor(Number(raw?.feedbackCount || 0)));

  const rawMsg = Math.max(0, Math.floor(Number(raw?.totalMessages || DEFAULT_ADVICE_IMPACT_STATS.totalMessages)));
  const rawAdv = Math.max(0, Math.floor(Number(raw?.usersAdvised || DEFAULT_ADVICE_IMPACT_STATS.usersAdvised)));
  const rawHap = Math.max(0, Math.floor(Number(raw?.happyUsers || DEFAULT_ADVICE_IMPACT_STATS.happyUsers)));

  const baseMsg = Math.max(DEFAULT_ADVICE_IMPACT_STATS.totalMessages, rawMsg);
  const baseAdv = Math.max(DEFAULT_ADVICE_IMPACT_STATS.usersAdvised, rawAdv);
  const baseHap = Math.max(DEFAULT_ADVICE_IMPACT_STATS.happyUsers, rawHap);

  return {
    totalMessages: baseMsg + threeDayAuto + feedbackBonus,
    usersAdvised: baseAdv + threeDayAuto + feedbackBonus,
    happyUsers: baseHap + threeDayAuto + feedbackBonus,
    feedbackCount: feedbackBonus,
    updatedAt: raw?.updatedAt,
  };
}

async function incrementPublicAdviceStat(
  field: 'totalMessages' | 'usersAdvised' | 'happyUsers' | 'feedbackCount'
): Promise<void> {
  const statsRef = doc(db, PUBLIC_COUNTERS_COLLECTION, ADVICE_STATS_DOC_ID);
  const nowIso = new Date().toISOString();
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(statsRef);
      if (!snap.exists()) {
        const initial: AdviceImpactStats = {
          totalMessages: DEFAULT_ADVICE_IMPACT_STATS.totalMessages + (field === 'totalMessages' ? 1 : 0),
          usersAdvised: DEFAULT_ADVICE_IMPACT_STATS.usersAdvised + (field === 'usersAdvised' ? 1 : 0),
          happyUsers: DEFAULT_ADVICE_IMPACT_STATS.happyUsers + (field === 'happyUsers' ? 1 : 0),
          feedbackCount: (field === 'feedbackCount' ? 1 : 0),
          updatedAt: nowIso,
        };
        tx.set(statsRef, initial);
        return;
      }
      const data = snap.data() as Partial<AdviceImpactStats>;
      const next: AdviceImpactStats = {
        totalMessages: Math.max(0, Number(data.totalMessages || DEFAULT_ADVICE_IMPACT_STATS.totalMessages)) + (field === 'totalMessages' ? 1 : 0),
        usersAdvised: Math.max(0, Number(data.usersAdvised || DEFAULT_ADVICE_IMPACT_STATS.usersAdvised)) + (field === 'usersAdvised' ? 1 : 0),
        happyUsers: Math.max(0, Number(data.happyUsers || DEFAULT_ADVICE_IMPACT_STATS.happyUsers)) + (field === 'happyUsers' ? 1 : 0),
        feedbackCount: Math.max(0, Number(data.feedbackCount || 0)) + (field === 'feedbackCount' ? 1 : 0),
        updatedAt: nowIso,
      };
      tx.update(statsRef, next);
    });
  } catch {
    // Non-blocking stats increment so primary user chat flow never fails
  }
}

export const adviceChatService = {
  /**
   * Read cached + dynamic 3-day increment public impact counters.
   * Completely local and zero Firebase read quota consumption.
   */
  getCachedAdviceImpactStats: (): AdviceImpactStats => {
    try {
      const raw = localStorage.getItem(STATS_CACHE_KEY);
      if (raw) {
        return normalizeImpactStats(JSON.parse(raw) as Partial<AdviceImpactStats>);
      }
    } catch {}
    return normalizeImpactStats(DEFAULT_ADVICE_IMPACT_STATS);
  },

  /**
   * Quota-safe subscription: Reads cache instantly, updates on snapshot without spamming.
   */
  subscribeAdviceImpactStats: (
    callback: (stats: AdviceImpactStats) => void
  ): (() => void) => {
    // Send immediate computed value first
    callback(adviceChatService.getCachedAdviceImpactStats());

    const statsRef = doc(db, PUBLIC_COUNTERS_COLLECTION, ADVICE_STATS_DOC_ID);
    return onSnapshot(
      statsRef,
      (snap) => {
        if (!snap.exists()) {
          callback(adviceChatService.getCachedAdviceImpactStats());
          return;
        }
        const clean = normalizeImpactStats(snap.data() as Partial<AdviceImpactStats>);
        try {
          localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(snap.data()));
          localStorage.setItem(STATS_FETCH_TS_KEY, String(Date.now()));
        } catch {}
        callback(clean);
      },
      () => {
        callback(adviceChatService.getCachedAdviceImpactStats());
      }
    );
  },

  /**
   * Quota-safe single fetch with 15-minute client cache to protect Firebase free-tier read limits.
   */
  fetchAdviceImpactStatsOnce: async (): Promise<AdviceImpactStats> => {
    try {
      const lastFetch = Number(localStorage.getItem(STATS_FETCH_TS_KEY) || 0);
      if (Date.now() - lastFetch < STATS_CACHE_TTL_MS) {
        return adviceChatService.getCachedAdviceImpactStats();
      }

      const snap = await getDoc(doc(db, PUBLIC_COUNTERS_COLLECTION, ADVICE_STATS_DOC_ID));
      if (!snap.exists()) return adviceChatService.getCachedAdviceImpactStats();
      const clean = normalizeImpactStats(snap.data() as Partial<AdviceImpactStats>);
      try {
        localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(snap.data()));
        localStorage.setItem(STATS_FETCH_TS_KEY, String(Date.now()));
      } catch {}
      return clean;
    } catch {
      return adviceChatService.getCachedAdviceImpactStats();
    }
  },

  /**
   * Listen to the signed-in user's single thread document (`advice_threads/{uid}`).
   * Costs 1 Firestore read when attached; automatically closes when user leaves page.
   */
  listenUserAdviceThread: (
    uid: string,
    callback: (thread: AdviceThread | null) => void,
    onError?: (err: Error) => void
  ): (() => void) => {
    const docPath = `${ADVICE_THREADS_COLLECTION}/${uid}`;
    const docRef = doc(db, ADVICE_THREADS_COLLECTION, uid);

    return onSnapshot(
      docRef,
      (snap) => {
        if (!snap.exists()) {
          callback(null);
          return;
        }
        const data = snap.data() as AdviceThread;
        callback({
          ...data,
          ownerUid: data.ownerUid || snap.id,
          messages: Array.isArray(data.messages) ? data.messages : [],
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, docPath);
        } catch (wrapped) {
          if (onError && wrapped instanceof Error) {
            onError(wrapped);
          }
        }
      }
    );
  },

  /**
   * Save user's mandatory onboarding State & Mobile Number inside BOTH:
   * 1. `users/{uid}`
   * 2. `advice_threads/{uid}` (so Citizen immediately appears in Admin Dashboard with State & Phone before sending first message)
   */
  saveUserOnboardingProfile: async (params: {
    user: FirebaseUser;
    ownerState: string;
    ownerPhone: string;
    ownerCity?: string;
  }): Promise<void> => {
    const { user, ownerState, ownerPhone, ownerCity } = params;
    const cleanState = sanitizeText(ownerState).slice(0, 80);
    const cleanPhone = sanitizeText(ownerPhone).slice(0, 20);
    const cleanCity = sanitizeText(ownerCity || cleanState).slice(0, 80);
    const nowIso = new Date().toISOString();
    const today = getTodayDateKey();
    const rawName = sanitizeText(user.displayName || '') || (user.email ? user.email.split('@')[0] : 'Citizen');
    const safeName = rawName.slice(0, 80) || 'Citizen';
    const safeEmail = (user.email || '').trim().slice(0, 120);
    const safePhotoUrl = (user.photoURL || '').trim().slice(0, 500);

    // 1. Persist to `users/{uid}`
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          displayName: safeName,
          email: safeEmail,
          state: cleanState,
          phone: cleanPhone,
          city: cleanCity,
          updatedAt: nowIso,
        },
        { merge: true }
      );
    } catch {
      // Non-blocking fallback
    }

    // 2. Persist to `advice_threads/{uid}` so citizen is immediately listed in Admin Dashboard
    try {
      const threadRef = doc(db, ADVICE_THREADS_COLLECTION, user.uid);
      const snap = await getDoc(threadRef);
      if (!snap.exists()) {
        const initialThread: AdviceThread = {
          ownerUid: user.uid,
          ownerName: safeName,
          ownerEmail: safeEmail,
          ...(safePhotoUrl ? { ownerPhotoUrl: safePhotoUrl } : {}),
          ownerPhone: cleanPhone,
          ownerState: cleanState,
          ownerCity: cleanCity,
          preferredLang: 'en',
          topic: 'cyber_fraud',
          status: 'open',
          messages: [],
          dailyDate: today,
          dailyCount: 0,
          unreadByAdmin: true,
          lastMessageAt: nowIso,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        await setDoc(threadRef, initialThread);
      } else {
        await updateDoc(threadRef, {
          ownerPhone: cleanPhone,
          ownerState: cleanState,
          ownerCity: cleanCity,
          unreadByAdmin: true,
          updatedAt: nowIso,
        });
      }
    } catch {
      // Non-blocking fallback
    }
  },

  /**
   * Sends a validated user message into their single bounded Firestore thread doc.
   * Respects daily cap (15/day) and array cap (30 messages max).
   */
  sendUserAdviceMessage: async (params: {
    user: FirebaseUser;
    topic: AdviceTopic;
    text: string;
    currentThread: AdviceThread | null;
    ownerPhone?: string;
    ownerState?: string;
    ownerCity?: string;
    preferredLang?: 'en' | 'hi' | 'bn';
  }): Promise<void> => {
    const { user, topic, text, currentThread, ownerPhone, ownerState, ownerCity, preferredLang } = params;
    const today = getTodayDateKey();
    const nowIso = new Date().toISOString();
    const docPath = `${ADVICE_THREADS_COLLECTION}/${user.uid}`;

    const rawName = sanitizeText(user.displayName || '') || (user.email ? user.email.split('@')[0] : 'Citizen');
    const safeName = rawName.slice(0, 80) || 'Citizen';
    const safeEmail = (user.email || '').trim().slice(0, 120);
    const safePhotoUrl = (user.photoURL || '').trim().slice(0, 500);
    const safePhone = sanitizeText(ownerPhone || currentThread?.ownerPhone || '').slice(0, 20);
    const safeState = sanitizeText(ownerState || currentThread?.ownerState || '').slice(0, 80);
    const safeCity = sanitizeText(ownerCity || currentThread?.ownerCity || safeState).slice(0, 80);
    const safeLang: 'en' | 'hi' | 'bn' = preferredLang || currentThread?.preferredLang || 'en';

    const existingCountToday =
      currentThread && currentThread.dailyDate === today ? Number(currentThread.dailyCount || 0) : 0;

    if (existingCountToday >= DAILY_USER_MESSAGE_LIMIT) {
      throw new Error('DAILY_QUOTA_REACHED');
    }

    const newMessage: AdviceChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'user',
      senderName: safeName,
      text: sanitizeText(text).slice(0, 600),
      createdAt: nowIso,
    };

    const docRef = doc(db, ADVICE_THREADS_COLLECTION, user.uid);

    if (!currentThread) {
      const initialThread: AdviceThread = {
        ownerUid: user.uid,
        ownerName: safeName,
        ownerEmail: safeEmail,
        ...(safePhotoUrl ? { ownerPhotoUrl: safePhotoUrl } : {}),
        ...(safePhone ? { ownerPhone: safePhone } : {}),
        ...(safeState ? { ownerState: safeState } : {}),
        ...(safeCity ? { ownerCity: safeCity } : {}),
        preferredLang: safeLang,
        topic,
        status: 'open',
        messages: [newMessage],
        dailyDate: today,
        dailyCount: 1,
        unreadByAdmin: true,
        lastMessageAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      try {
        await setDoc(docRef, initialThread);
        await incrementPublicAdviceStat('totalMessages');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      }
      return;
    }

    const prevMessages = Array.isArray(currentThread.messages) ? currentThread.messages : [];
    const nextMessages = [...prevMessages, newMessage].slice(-MAX_MESSAGES_PER_THREAD);
    const nextDailyCount = existingCountToday + 1;

    try {
      await updateDoc(docRef, {
        ownerName: safeName,
        ...(safePhotoUrl ? { ownerPhotoUrl: safePhotoUrl } : {}),
        ...(safePhone ? { ownerPhone: safePhone } : {}),
        ...(safeState ? { ownerState: safeState } : {}),
        ...(safeCity ? { ownerCity: safeCity } : {}),
        preferredLang: safeLang,
        topic,
        status: 'open',
        messages: nextMessages,
        dailyDate: today,
        dailyCount: nextDailyCount,
        unreadByAdmin: true,
        lastMessageAt: nowIso,
        updatedAt: nowIso,
      });
      await incrementPublicAdviceStat('totalMessages');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  },

  /**
   * Mark thread as helpful/satisfied by the citizen (updates thread + increments feedbackCount so +1 is added to all 3 numbers).
   */
  markThreadSatisfied: async (uid: string): Promise<void> => {
    const docPath = `${ADVICE_THREADS_COLLECTION}/${uid}`;
    const nowIso = new Date().toISOString();
    try {
      await updateDoc(doc(db, ADVICE_THREADS_COLLECTION, uid), {
        userSatisfied: true,
        updatedAt: nowIso,
      });
      // Increments feedback count in public_counters/advice_stats so all 3 dashboard numbers receive +1
      await incrementPublicAdviceStat('feedbackCount');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  },

  /**
   * Admin Desk: Listen to incoming advice threads (max 100 latest).
   */
  listenAllAdviceThreadsForAdmin: (
    callback: (threads: AdviceThread[]) => void,
    onError?: (err: Error) => void
  ): (() => void) => {
    const q = query(
      collection(db, ADVICE_THREADS_COLLECTION),
      orderBy('lastMessageAt', 'desc'),
      limit(100)
    );

    return onSnapshot(
      q,
      (snap) => {
        const list: AdviceThread[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data() as AdviceThread;
          list.push({
            ...data,
            ownerUid: data.ownerUid || docSnap.id,
            messages: Array.isArray(data.messages) ? data.messages : [],
          });
        });
        callback(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, ADVICE_THREADS_COLLECTION);
        } catch (wrapped) {
          if (onError && wrapped instanceof Error) {
            onError(wrapped);
          }
        }
      }
    );
  },

  /**
   * Admin Desk: Send live reply to a user's thread document.
   */
  sendAdminAdviceReply: async (
    thread: AdviceThread,
    replyText: string,
    adminEmail: string,
    senderDisplayName = 'Less Creation Team'
  ): Promise<void> => {
    const cleaned = sanitizeText(replyText).slice(0, 1000);
    if (!cleaned) return;

    const nowIso = new Date().toISOString();
    const docPath = `${ADVICE_THREADS_COLLECTION}/${thread.ownerUid}`;
    const replyMsg: AdviceChatMessage = {
      id: `adm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'admin',
      senderName: sanitizeText(senderDisplayName).slice(0, 60) || 'Less Creation Team',
      text: cleaned,
      createdAt: nowIso,
    };

    const prevMessages = Array.isArray(thread.messages) ? thread.messages : [];
    const hadAdminReplyBefore = prevMessages.some((m) => m.sender === 'admin');
    const nextMessages = [...prevMessages, replyMsg].slice(-MAX_MESSAGES_PER_THREAD);

    try {
      await updateDoc(doc(db, ADVICE_THREADS_COLLECTION, thread.ownerUid), {
        messages: nextMessages,
        status: 'replied',
        unreadByAdmin: false,
        lastMessageAt: nowIso,
        updatedAt: nowIso,
        resolvedBy: adminEmail,
      });
      if (!hadAdminReplyBefore) {
        await incrementPublicAdviceStat('usersAdvised');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  },

  /**
   * Admin Desk: Update status (`open` | `replied` | `resolved`).
   */
  updateAdviceThreadStatus: async (
    uid: string,
    status: AdviceThread['status'],
    adminEmail?: string
  ): Promise<void> => {
    const docPath = `${ADVICE_THREADS_COLLECTION}/${uid}`;
    const nowIso = new Date().toISOString();
    try {
      await updateDoc(doc(db, ADVICE_THREADS_COLLECTION, uid), {
        status,
        unreadByAdmin: status === 'open',
        updatedAt: nowIso,
        ...(adminEmail ? { resolvedBy: adminEmail } : {}),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  },

  /**
   * Admin Desk: Save / sync public dashboard impact counters (`public_counters/advice_stats`).
   */
  savePublicAdviceImpactStats: async (stats: {
    totalMessages: number;
    usersAdvised: number;
    happyUsers: number;
    feedbackCount?: number;
  }): Promise<void> => {
    const docPath = `${PUBLIC_COUNTERS_COLLECTION}/${ADVICE_STATS_DOC_ID}`;
    const clean: AdviceImpactStats = {
      totalMessages: Math.max(0, Math.floor(Number(stats.totalMessages) || 0)),
      usersAdvised: Math.max(0, Math.floor(Number(stats.usersAdvised) || 0)),
      happyUsers: Math.max(0, Math.floor(Number(stats.happyUsers) || 0)),
      feedbackCount: Math.max(0, Math.floor(Number(stats.feedbackCount || 0))),
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, PUBLIC_COUNTERS_COLLECTION, ADVICE_STATS_DOC_ID), clean);
      try {
        localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(clean));
      } catch {}
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  },

  /**
   * Admin Desk: Delete an entire user thread document.
   */
  deleteAdviceThread: async (uid: string): Promise<void> => {
    const docPath = `${ADVICE_THREADS_COLLECTION}/${uid}`;
    try {
      await deleteDoc(doc(db, ADVICE_THREADS_COLLECTION, uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  },
};

