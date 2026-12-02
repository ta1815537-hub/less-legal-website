import { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { AdviceChatMessage, AdviceThread, AdviceTopic } from '../types';
import { getTodayDateKey, sanitizeText } from '../utils/security';

export const ADVICE_THREADS_COLLECTION = 'advice_threads';
export const DAILY_USER_MESSAGE_LIMIT = 15;
export const MAX_MESSAGES_PER_THREAD = 30;
export const MESSAGE_COOLDOWN_SECONDS = 10;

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

export const adviceChatService = {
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
   * Sends a validated user message into their single bounded Firestore thread doc.
   * Respects daily cap (15/day) and array cap (30 messages max).
   */
  sendUserAdviceMessage: async (params: {
    user: FirebaseUser;
    topic: AdviceTopic;
    text: string;
    currentThread: AdviceThread | null;
    ownerPhone?: string;
    ownerCity?: string;
    preferredLang?: 'en' | 'hi' | 'bn';
  }): Promise<void> => {
    const { user, topic, text, currentThread, ownerPhone, ownerCity, preferredLang } = params;
    const today = getTodayDateKey();
    const nowIso = new Date().toISOString();
    const docPath = `${ADVICE_THREADS_COLLECTION}/${user.uid}`;

    const rawName = sanitizeText(user.displayName || '') || (user.email ? user.email.split('@')[0] : 'Citizen');
    const safeName = rawName.slice(0, 80) || 'Citizen';
    const safeEmail = (user.email || '').trim().slice(0, 120);
    const safePhotoUrl = (user.photoURL || '').trim().slice(0, 500);
    const safePhone = sanitizeText(ownerPhone || currentThread?.ownerPhone || '').slice(0, 20);
    const safeCity = sanitizeText(ownerCity || currentThread?.ownerCity || '').slice(0, 80);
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
