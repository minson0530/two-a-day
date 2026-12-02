// All Firestore access lives here.
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from './firebase';
import { generateInviteCode, isValidInviteCode, normalizeInviteCode } from './code';
import { COINS } from '../game/config';
import type { StreakUpdate } from '../game/today';
import type { DictSource, Sense } from './dictionary';
import type { Answer, Circle, Distractors, Member, MenuEntry, Player, UserProfile, Word } from './types';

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
    bricks: typeof d.bricks === 'number' ? d.bricks : 0,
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

// ---------------------------------------------------------------------------
// Members

function shortName(name: string): string {
  return name.trim().split(/\s+/)[0] || 'Friend';
}

/** Profiles of the given members, in the same order. Missing profiles get a placeholder. */
export async function getMembers(uids: string[]): Promise<Member[]> {
  const snaps = await Promise.all(uids.map((uid) => getDoc(doc(db, 'users', uid))));
  return snaps.map((s, i) => {
    const d = s.data() ?? {};
    const name = String(d.name ?? 'Friend');
    return { uid: uids[i]!, name, shortName: shortName(name), photoURL: (d.photoURL as string | null) ?? null };
  });
}

// ---------------------------------------------------------------------------
// Live circle data

type Unsub = () => void;
type OnError = (err: unknown) => void;

function toWord(snap: QueryDocumentSnapshot<DocumentData>): Word {
  const d = snap.data({ serverTimestamps: 'estimate' });
  return {
    id: snap.id,
    word: String(d.word ?? ''),
    ...(d.ipa ? { ipa: String(d.ipa) } : {}),
    ...(d.audio ? { audio: String(d.audio) } : {}),
    senses: Array.isArray(d.senses) ? (d.senses as Sense[]) : [],
    ...(d.ko ? { ko: String(d.ko) } : {}),
    ...(d.src ? { src: String(d.src) } : {}),
    by: String(d.by ?? ''),
    day: String(d.day ?? ''),
    at: toMillis(d.at) || Date.now(),
    source: (d.source as DictSource) ?? 'manual',
    ...(d.distractors ? { distractors: d.distractors as Distractors } : {}),
  };
}

export function watchWords(cid: string, onData: (words: Word[]) => void, onError: OnError): Unsub {
  return onSnapshot(collection(db, 'circles', cid, 'words'), (s) => onData(s.docs.map(toWord)), onError);
}

export function watchMyMenu(cid: string, uid: string, onData: (menu: MenuEntry[]) => void, onError: OnError): Unsub {
  const q = query(collection(db, 'circles', cid, 'menu'), where('uid', '==', uid));
  return onSnapshot(
    q,
    (s) =>
      onData(
        s.docs.map((d) => {
          const x = d.data({ serverTimestamps: 'estimate' });
          return {
            id: d.id,
            uid: String(x.uid),
            wid: String(x.wid),
            studiedDay: String(x.studiedDay ?? ''),
            studiedAt: toMillis(x.studiedAt) || Date.now(),
          };
        }),
      ),
    onError,
  );
}

export function watchMyAnswers(cid: string, uid: string, onData: (answers: Answer[]) => void, onError: OnError): Unsub {
  const q = query(collection(db, 'circles', cid, 'answers'), where('uid', '==', uid));
  return onSnapshot(
    q,
    (s) =>
      onData(
        s.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            uid: String(x.uid),
            wid: String(x.wid),
            level: Number(x.level ?? 1),
            mastered: !!x.mastered,
            rightCount: Number(x.rightCount ?? 0),
            wrongCount: Number(x.wrongCount ?? 0),
            lastDay: String(x.lastDay ?? ''),
            ...(x.nextReview ? { nextReview: String(x.nextReview) } : {}),
          };
        }),
      ),
    onError,
  );
}

function toPlayer(d: DocumentData): Player {
  return {
    coins: Number(d.coins ?? 0),
    streak: Number(d.streak ?? 0),
    ...(d.lastFullDay ? { lastFullDay: String(d.lastFullDay) } : {}),
    ...(d.animal ? { animal: String(d.animal) } : {}),
    ...(d.look ? { look: d.look as Player['look'] } : {}),
    ...(Array.isArray(d.owned) ? { owned: d.owned as string[] } : {}),
  };
}

/** Every member's player doc, keyed by uid. */
export function watchPlayers(cid: string, onData: (players: Record<string, Player>) => void, onError: OnError): Unsub {
  return onSnapshot(
    collection(db, 'circles', cid, 'players'),
    (s) => onData(Object.fromEntries(s.docs.map((d) => [d.id, toPlayer(d.data())]))),
    onError,
  );
}

// ---------------------------------------------------------------------------
// Posting and studying

export interface NewWord {
  word: string;
  ipa?: string;
  audio?: string;
  senses: Sense[];
  ko?: string;
  src?: string;
  source: DictSource;
  distractors: Distractors;
}

/**
 * Save a word in one batch: the word, +1 brick for the street, +10 coins
 * (plus any 7-day streak bonus), the streak, and the word on the poster's
 * own menu. Validation happens before this (game/today.ts postProblem).
 */
export async function postWord(
  cid: string,
  uid: string,
  day: string,
  w: NewWord,
  streak: StreakUpdate | null,
): Promise<string> {
  const batch = writeBatch(db);
  const wordRef = doc(collection(db, 'circles', cid, 'words'));
  const clean = Object.fromEntries(Object.entries(w).filter(([, v]) => v !== undefined && v !== ''));
  batch.set(wordRef, { ...clean, by: uid, day, at: serverTimestamp() });
  batch.update(doc(db, 'circles', cid), { bricks: increment(1) });
  batch.set(
    doc(db, 'circles', cid, 'players', uid),
    {
      coins: increment(COINS.wordPosted + (streak?.bonus ?? 0)),
      ...(streak ? { streak: streak.streak, lastFullDay: streak.lastFullDay } : {}),
    },
    { merge: true },
  );
  batch.set(doc(db, 'circles', cid, 'menu', `${uid}__${wordRef.id}`), {
    uid,
    wid: wordRef.id,
    studiedDay: day,
    studiedAt: serverTimestamp(),
  });
  await batch.commit();
  return wordRef.id;
}

/** "Got it": put another member's word on this user's menu, with the study coins. */
export async function studyWord(cid: string, uid: string, wid: string, day: string, coins: number): Promise<void> {
  const batch = writeBatch(db);
  batch.set(doc(db, 'circles', cid, 'menu', `${uid}__${wid}`), {
    uid,
    wid,
    studiedDay: day,
    studiedAt: serverTimestamp(),
  });
  if (coins > 0) {
    batch.set(doc(db, 'circles', cid, 'players', uid), { coins: increment(coins) }, { merge: true });
  }
  await batch.commit();
}

/** Delete your own word: removes it from your menu and takes back its 10 coins. Bricks stay. */
export async function deleteWord(cid: string, uid: string, wid: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'circles', cid, 'words', wid));
  batch.delete(doc(db, 'circles', cid, 'menu', `${uid}__${wid}`));
  batch.set(doc(db, 'circles', cid, 'players', uid), { coins: increment(-COINS.wordPosted) }, { merge: true });
  await batch.commit();
}
