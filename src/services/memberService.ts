import { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { MemberProfile, MemberTask, MemberTaskSubmission } from '../types';
import { sanitizeText } from '../utils/security';

export const MEMBERS_COLLECTION = 'members';
export const MEMBER_TASKS_COLLECTION = 'member_tasks';
export const MEMBER_SUBMISSIONS_COLLECTION = 'member_task_submissions';

export enum MemberOperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: MemberOperationType;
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

function handleFirestoreError(
  error: unknown,
  operationType: MemberOperationType,
  path: string | null
): never {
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

export async function verifyMemberConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function generateMemberCode(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i += 1) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 90000;
  }
  const num = 10000 + Math.abs(hash);
  return `LCM-${num}`;
}

export function buildTaskId(): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `task_${Date.now()}_${rand}`;
}

export function buildSubmissionId(taskId: string, uid: string): string {
  return `${taskId}_${uid}`;
}

export const memberService = {
  async getMemberByUid(uid: string): Promise<MemberProfile | null> {
    const path = `${MEMBERS_COLLECTION}/${uid}`;
    try {
      const snap = await getDoc(doc(db, MEMBERS_COLLECTION, uid));
      if (!snap.exists()) return null;
      return snap.data() as MemberProfile;
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.GET, path);
    }
  },

  async touchReturningLogin(member: MemberProfile, user?: FirebaseUser | null): Promise<MemberProfile> {
    const now = new Date().toISOString();
    const path = `${MEMBERS_COLLECTION}/${member.uid}`;
    const patch: Record<string, any> = {
      lastLoginAt: now,
      updatedAt: now,
    };
    const nextPhoto = user?.photoURL ? user.photoURL.slice(0, 500) : '';
    if (nextPhoto && nextPhoto !== member.photoUrl) {
      patch.photoUrl = nextPhoto;
    }
    try {
      await updateDoc(doc(db, MEMBERS_COLLECTION, member.uid), patch);
      return {
        ...member,
        ...patch,
      };
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.UPDATE, path);
    }
  },

  async registerMember(
    user: FirebaseUser,
    input: {
      fullName: string;
      state: string;
      age: number;
      education: string;
      interest: string;
      joiningReason: string;
    }
  ): Promise<MemberProfile> {
    const now = new Date().toISOString();
    const cleanEmail = (user.email || '').trim().toLowerCase();
    const cleanName = sanitizeText(input.fullName).trim().slice(0, 80);
    const cleanState = sanitizeText(input.state).trim().slice(0, 80);
    const cleanEducation = sanitizeText(input.education).trim().slice(0, 120);
    const cleanInterest = sanitizeText(input.interest).trim().slice(0, 120);
    const cleanReason = sanitizeText(input.joiningReason).trim().slice(0, 1000);
    const numericAge = Math.max(13, Math.min(100, Math.floor(Number(input.age) || 18)));

    const profile: MemberProfile = {
      uid: user.uid,
      memberCode: generateMemberCode(user.uid),
      email: cleanEmail,
      ...(user.photoURL ? { photoUrl: user.photoURL.slice(0, 500) } : {}),
      fullName: cleanName,
      state: cleanState,
      age: numericAge,
      education: cleanEducation,
      interest: cleanInterest,
      joiningReason: cleanReason,
      rewardPoints: 0,
      completedTasksCount: 0,
      seminarEligible: true,
      badges: ['Founding Member'],
      status: 'active',
      joinedAt: now,
      lastLoginAt: now,
      updatedAt: now,
    };

    const path = `${MEMBERS_COLLECTION}/${user.uid}`;
    try {
      await setDoc(doc(db, MEMBERS_COLLECTION, user.uid), profile);
      return profile;
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.CREATE, path);
    }
  },

  async updateOwnProfile(
    uid: string,
    updates: {
      fullName: string;
      state: string;
      age: number;
      education: string;
      interest: string;
      joiningReason: string;
    }
  ): Promise<void> {
    const now = new Date().toISOString();
    const path = `${MEMBERS_COLLECTION}/${uid}`;
    try {
      await updateDoc(doc(db, MEMBERS_COLLECTION, uid), {
        fullName: sanitizeText(updates.fullName).trim().slice(0, 80),
        state: sanitizeText(updates.state).trim().slice(0, 80),
        age: Math.max(13, Math.min(100, Math.floor(Number(updates.age) || 18))),
        education: sanitizeText(updates.education).trim().slice(0, 120),
        interest: sanitizeText(updates.interest).trim().slice(0, 120),
        joiningReason: sanitizeText(updates.joiningReason).trim().slice(0, 1000),
        updatedAt: now,
      });
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.UPDATE, path);
    }
  },

  listenMemberProfile(
    uid: string,
    onData: (profile: MemberProfile | null) => void,
    onError?: (err: Error) => void
  ): () => void {
    const path = `${MEMBERS_COLLECTION}/${uid}`;
    return onSnapshot(
      doc(db, MEMBERS_COLLECTION, uid),
      (snap) => {
        onData(snap.exists() ? (snap.data() as MemberProfile) : null);
      },
      (err) => {
        if (onError) onError(err);
        else console.error('Member profile listener error:', path, err);
      }
    );
  },

  listenTasksForMember(
    uid: string,
    onData: (tasks: MemberTask[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    let allTasks: MemberTask[] = [];
    let specificTasks: MemberTask[] = [];

    const emitMerged = () => {
      const mergedMap = new Map<string, MemberTask>();
      [...allTasks, ...specificTasks].forEach((t) => {
        mergedMap.set(t.id, t);
      });
      const sorted = Array.from(mergedMap.values()).sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
      onData(sorted);
    };

    const qAll = query(collection(db, MEMBER_TASKS_COLLECTION), where('targetType', '==', 'all'));
    const qSpecific = query(collection(db, MEMBER_TASKS_COLLECTION), where('targetUid', '==', uid));

    const unsubAll = onSnapshot(
      qAll,
      (snap) => {
        allTasks = snap.docs.map((d) => d.data() as MemberTask);
        emitMerged();
      },
      (err) => {
        if (onError) onError(err);
      }
    );

    const unsubSpecific = onSnapshot(
      qSpecific,
      (snap) => {
        specificTasks = snap.docs.map((d) => d.data() as MemberTask);
        emitMerged();
      },
      (err) => {
        if (onError) onError(err);
      }
    );

    return () => {
      unsubAll();
      unsubSpecific();
    };
  },

  listenSubmissionsForMember(
    uid: string,
    onData: (submissions: MemberTaskSubmission[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    const qSubs = query(collection(db, MEMBER_SUBMISSIONS_COLLECTION), where('memberUid', '==', uid));
    return onSnapshot(
      qSubs,
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as MemberTaskSubmission)
          .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
        onData(list);
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  },

  async submitTaskCompletion(
    member: MemberProfile,
    task: MemberTask,
    submissionNote: string,
    proofUrl?: string
  ): Promise<MemberTaskSubmission> {
    const subId = buildSubmissionId(task.id, member.uid);
    const cleanNote = sanitizeText(submissionNote).trim().slice(0, 1500);
    const cleanProof = sanitizeText(proofUrl || '').trim().slice(0, 500);
    const now = new Date().toISOString();
    const path = `${MEMBER_SUBMISSIONS_COLLECTION}/${subId}`;

    try {
      const existingSnap = await getDoc(doc(db, MEMBER_SUBMISSIONS_COLLECTION, subId));
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as MemberTaskSubmission;
        if (existingData.status === 'approved') {
          return existingData;
        }
        const updatePayload: Record<string, any> = {
          submissionNote: cleanNote,
          submittedAt: now,
          status: 'submitted',
        };
        if (cleanProof) {
          updatePayload.proofUrl = cleanProof;
        }
        await updateDoc(doc(db, MEMBER_SUBMISSIONS_COLLECTION, subId), updatePayload);
        return {
          ...existingData,
          ...updatePayload,
        };
      }

      const submission: MemberTaskSubmission = {
        id: subId,
        taskId: task.id,
        taskTitle: task.title.slice(0, 160),
        memberUid: member.uid,
        memberName: member.fullName.slice(0, 80),
        memberEmail: member.email,
        memberCode: member.memberCode,
        rewardPoints: task.rewardPoints,
        rewardLabel: task.rewardLabel.slice(0, 120),
        submissionNote: cleanNote,
        ...(cleanProof ? { proofUrl: cleanProof } : {}),
        status: 'submitted',
        submittedAt: now,
      };

      await setDoc(doc(db, MEMBER_SUBMISSIONS_COLLECTION, subId), submission);
      return submission;
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.WRITE, path);
    }
  },

  // =========================================================
  // ADMIN PANEL OPERATIONS
  // =========================================================
  listenAllMembersForAdmin(
    onData: (members: MemberProfile[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    return onSnapshot(
      collection(db, MEMBERS_COLLECTION),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as MemberProfile)
          .sort((a, b) => (b.joinedAt || '').localeCompare(a.joinedAt || ''));
        onData(list);
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  },

  listenAllTasksForAdmin(
    onData: (tasks: MemberTask[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    return onSnapshot(
      collection(db, MEMBER_TASKS_COLLECTION),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as MemberTask)
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        onData(list);
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  },

  listenAllSubmissionsForAdmin(
    onData: (submissions: MemberTaskSubmission[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    return onSnapshot(
      collection(db, MEMBER_SUBMISSIONS_COLLECTION),
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as MemberTaskSubmission)
          .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
        onData(list);
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  },

  async createMemberTask(payload: {
    title: string;
    description: string;
    category: string;
    targetType: 'all' | 'specific';
    targetUid?: string;
    targetMemberName?: string;
    rewardPoints: number;
    rewardLabel: string;
    seminarPerk: string;
    dueDate?: string;
    createdBy: string;
  }): Promise<MemberTask> {
    const id = buildTaskId();
    const now = new Date().toISOString();
    const task: MemberTask = {
      id,
      title: sanitizeText(payload.title).trim().slice(0, 160),
      description: sanitizeText(payload.description).trim().slice(0, 1500),
      category: sanitizeText(payload.category).trim().slice(0, 60) || 'Legal Awareness',
      targetType: payload.targetType,
      ...(payload.targetType === 'specific' && payload.targetUid ? { targetUid: payload.targetUid } : {}),
      ...(payload.targetType === 'specific' && payload.targetMemberName
        ? { targetMemberName: payload.targetMemberName }
        : {}),
      rewardPoints: Math.max(5, Math.min(10000, Math.floor(Number(payload.rewardPoints) || 50))),
      rewardLabel: sanitizeText(payload.rewardLabel).trim().slice(0, 120) || 'Reward Points + Certificate',
      seminarPerk:
        sanitizeText(payload.seminarPerk).trim().slice(0, 200) ||
        'Priority Invitation to Less Legal Awareness Seminar',
      ...(payload.dueDate ? { dueDate: payload.dueDate } : {}),
      isActive: true,
      createdAt: now,
      updatedAt: now,
      createdBy: payload.createdBy,
    };

    const path = `${MEMBER_TASKS_COLLECTION}/${id}`;
    try {
      await setDoc(doc(db, MEMBER_TASKS_COLLECTION, id), task);
      return task;
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.CREATE, path);
    }
  },

  async toggleTaskActive(taskId: string, isActive: boolean): Promise<void> {
    const path = `${MEMBER_TASKS_COLLECTION}/${taskId}`;
    try {
      await updateDoc(doc(db, MEMBER_TASKS_COLLECTION, taskId), {
        isActive,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.UPDATE, path);
    }
  },

  async deleteTask(taskId: string): Promise<void> {
    const path = `${MEMBER_TASKS_COLLECTION}/${taskId}`;
    try {
      await deleteDoc(doc(db, MEMBER_TASKS_COLLECTION, taskId));
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.DELETE, path);
    }
  },

  async reviewTaskSubmission(
    submission: MemberTaskSubmission,
    decision: 'approved' | 'rejected',
    adminNote?: string
  ): Promise<void> {
    const subRef = doc(db, MEMBER_SUBMISSIONS_COLLECTION, submission.id);
    const memberRef = doc(db, MEMBERS_COLLECTION, submission.memberUid);
    const now = new Date().toISOString();
    const cleanNote = sanitizeText(adminNote || '').trim().slice(0, 500);

    try {
      await runTransaction(db, async (tx) => {
        const subSnap = await tx.get(subRef);
        if (!subSnap.exists()) {
          throw new Error('Submission record no longer exists.');
        }
        const currentSub = subSnap.data() as MemberTaskSubmission;
        const alreadyApproved = currentSub.status === 'approved';

        const memberSnap = await tx.get(memberRef);

        const subUpdate: Record<string, any> = {
          status: decision,
          reviewedAt: now,
        };
        if (cleanNote) {
          subUpdate.adminNote = cleanNote;
        }
        tx.update(subRef, subUpdate);

        if (decision === 'approved' && !alreadyApproved && memberSnap.exists()) {
          const memberData = memberSnap.data() as MemberProfile;
          const nextPoints = (memberData.rewardPoints || 0) + (currentSub.rewardPoints || 0);
          const nextCompleted = (memberData.completedTasksCount || 0) + 1;
          const existingBadges = Array.isArray(memberData.badges) ? [...memberData.badges] : ['Founding Member'];

          if (nextCompleted >= 1 && !existingBadges.includes('Task Achiever')) {
            existingBadges.push('Task Achiever');
          }
          if (nextCompleted >= 3 && !existingBadges.includes('Seminar Delegate')) {
            existingBadges.push('Seminar Delegate');
          }
          if (nextPoints >= 200 && !existingBadges.includes('Legal Champion')) {
            existingBadges.push('Legal Champion');
          }

          tx.update(memberRef, {
            rewardPoints: nextPoints,
            completedTasksCount: nextCompleted,
            badges: existingBadges.slice(0, 10),
            updatedAt: now,
          });
        }
      });
    } catch (error) {
      handleFirestoreError(error, MemberOperationType.UPDATE, `${MEMBER_SUBMISSIONS_COLLECTION}/${submission.id}`);
    }
  },
};
