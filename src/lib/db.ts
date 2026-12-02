// All Firestore access lives here.
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from './firebase';
import { generateInviteCode, isValidInviteCode, normalizeInviteCode } from './code';
import type { Circle, UserProfile } from './types';

// ---------------------------------------------------------------------------
// Users

function displayName(user: User): string {
  return user.displayName ?? user.email?.split('@')[0] ?? 'Friend';
}

/** Create users/{uid} from the Google profile on first sign-in. */
export async function ensureUserProfile(user: User): Promise<void> {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, {
    name: displayName(user),
    photoURL: user.photoURL ?? null,
    createdAt: serverTimestamp(),
  });
}

export function profileFromUser(user: User): UserProfile {
  return { uid: user.uid, name: displayName(user), photoURL: user.photoURL ?? null };
}

// ---------------------------------------------------------------------------
// Circles

export const CIRCLE_NAME_MAX = 40;

function toMillis(t: unknown): number {
  return t && typeof (t as Timestamp).toMillis === 'function' ? (t as Timestamp).toMillis() : 0;
}

function toCircle(snap: QueryDocumentSnapshot<DocumentData>): Circle {
  const d = snap.data();
  return {
    id: snap.id,
    name: String(d.name ?? ''),
    code: String(d.code ?? ''),
    owner: String(d.owner ?? ''),
    members: Array.isArray(d.members) ? (d.members as string[]) : [],
    createdAt: toMillis(d.createdAt),
  };
}

export function cleanCircleName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, CIRCLE_NAME_MAX);
}

/** Live list of the circles this user belongs to. */
export function watchMyCircles(
  uid: string,
  onData: (circles: Circle[]) => void,
  onError: (err: unknown) => void,
): () => void {
  const q = query(collection(db, 'circles'), where('members', 'array-contains', uid));
  return onSnapshot(q, (snap) => onData(snap.docs.map(toCircle)), onError);
}

async function findCircleByCode(code: string): Promise<Circle | null> {
  const snap = await getDocs(query(collection(db, 'circles'), where('code', '==', code), limit(1)));
  const first = snap.docs[0];
  return first ? toCircle(first) : null;
}

/** Create a circle owned by `uid`. Returns the new circle's id. */
export async function createCircle(uid: string, rawName: string): Promise<string> {
  const name = cleanCircleName(rawName);
  if (!name) throw new Error('Give your circle a name.');

  // Codes are random, so a clash is very unlikely; check a few times anyway.
  // (Two creates racing for the same code isn't prevented; fine at this scale.)
  let code = '';
  for (let i = 0; i < 5; i++) {
    const candidate = generateInviteCode();
    if (!(await findCircleByCode(candidate))) {
      code = candidate;
      break;
    }
  }
  if (!code) throw new Error('Couldn’t make an invite code. Please try again.');

  const ref = doc(collection(db, 'circles'));
  await setDoc(ref, { name, code, owner: uid, members: [uid], bricks: 0, createdAt: serverTimestamp() });
  return ref.id;
}

export type JoinResult = { id: string; alreadyMember: boolean };

/** Join the circle with this invite code. Returns its id. */
export async function joinCircle(uid: string, rawCode: string): Promise<JoinResult> {
  const code = normalizeInviteCode(rawCode);
  if (!isValidInviteCode(code)) throw new Error('Invite codes are 6 letters and numbers, like K7QM2X.');

  const circle = await findCircleByCode(code);
  if (!circle) throw new Error('No circle has that code. Check it and try again.');
  if (circle.members.includes(uid)) return { id: circle.id, alreadyMember: true };

  // The rules only allow adding yourself, appended to the existing list.
  await updateDoc(doc(db, 'circles', circle.id), { members: arrayUnion(uid) });
  return { id: circle.id, alreadyMember: false };
}

/** Rename a circle. The rules allow this for the owner only. */
export async function renameCircle(circleId: string, rawName: string): Promise<void> {
  const name = cleanCircleName(rawName);
  if (!name) throw new Error('The name can’t be empty.');
  await updateDoc(doc(db, 'circles', circleId), { name });
}
