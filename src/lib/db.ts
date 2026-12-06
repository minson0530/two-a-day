// All Firestore access lives here.
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  deleteField,
  increment,
  limit,
  onSnapshot,
  query,
  runTransaction,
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
import { COINS, UPGRADES } from '../game/config';
import type { StreakUpdate } from '../game/today';
import type { LetterDoc } from '../game/letters';
import type { DictSource, Sense } from './dictionary';
import type {
  Answer,
  CafeDay,
  Circle,
  DayGuest,
  Distractors,
  GuestProgress,
  Member,
  MenuEntry,
  Player,
  UpgradeKey,
  UserProfile,
  Word,
  Nudge,
} from './types';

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
    ...(d.playAs ? { playAs: String(d.playAs) } : {}),
    ...(d.look ? { look: d.look as Player['look'] } : {}),
    ...(d.ownLook ? { ownLook: d.ownLook as Player['ownLook'] } : {}),
    ...(Array.isArray(d.owned) ? { owned: d.owned as string[] } : {}),
    ...(Array.isArray(d.unlockedAnimals) ? { unlockedAnimals: d.unlockedAnimals as string[] } : {}),
    ...(d.cafe && typeof d.cafe === 'object' ? { cafe: d.cafe as Record<string, string> } : {}),
    ...(d.upgrades && typeof d.upgrades === 'object' ? { upgrades: d.upgrades as Player['upgrades'] } : {}),
    ...(Array.isArray(d.claimedSets) ? { claimedSets: d.claimedSets as string[] } : {}),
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

// ---------------------------------------------------------------------------
// Café: guests, the day's guest list, serving and upgrades

export function watchMyGuests(cid: string, uid: string, onData: (g: GuestProgress[]) => void, onError: OnError): Unsub {
  const q = query(collection(db, 'circles', cid, 'guests'), where('uid', '==', uid));
  return onSnapshot(
    q,
    (s) =>
      onData(
        s.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            uid: String(x.uid),
            guestId: String(x.guestId ?? ''),
            visits: Number(x.visits ?? 0),
            affinity: Number(x.affinity ?? 0),
            stage: String(x.stage ?? 'stranger'),
            lastVisitDay: String(x.lastVisitDay ?? ''),
            ...(x.bestFriendAt ? { bestFriendAt: toMillis(x.bestFriendAt) || Date.now() } : {}),
          };
        }),
      ),
    onError,
  );
}

const dayRef = (cid: string, uid: string, day: string) => doc(db, 'circles', cid, 'days', `${uid}__${day}`);

/** This user's café day doc, or null before the guest list is built. */
export function watchCafeDay(cid: string, uid: string, day: string, onData: (d: CafeDay | null) => void, onError: OnError): Unsub {
  return onSnapshot(
    dayRef(cid, uid, day),
    (snap) => {
      if (!snap.exists()) return onData(null);
      const x = snap.data();
      onData({
        id: snap.id,
        uid: String(x.uid ?? uid),
        day: String(x.day ?? day),
        guests: Array.isArray(x.guests) ? (x.guests as DayGuest[]) : [],
        served: x.served && typeof x.served === 'object' ? (x.served as Record<string, boolean>) : {},
        hintUsed: !!x.hintUsed,
        retryUsed: !!x.retryUsed,
      });
    },
    onError,
  );
}

/** Save today's guest list, unless another tab already did. */
export async function startCafeDay(cid: string, uid: string, day: string, guests: DayGuest[]): Promise<void> {
  const ref = dayRef(cid, uid, day);
  await runTransaction(db, async (tx) => {
    if ((await tx.get(ref)).exists()) return;
    tx.set(ref, { uid, day, guests, served: {}, hintUsed: false, retryUsed: false });
  });
}

/** Mark today's hint jar or Try again as used. */
export async function markDayUpgrade(cid: string, uid: string, day: string, which: 'hintUsed' | 'retryUsed'): Promise<void> {
  await setDoc(dayRef(cid, uid, day), { [which]: true }, { merge: true });
}

export interface ServeWrite {
  index: number;
  wid: string;
  guestId: string;
  ok: boolean;
  answer: Pick<Answer, 'level' | 'mastered' | 'rightCount' | 'wrongCount' | 'lastDay'> & { nextReview: string | null };
  affinity: number;
  stage: string;
  visits: number;
  unlocked: boolean;
  coins: number;
}

/** One served guest, in one batch: the answer, the guest's affinity, coins and the day's result. */
export async function saveServe(cid: string, uid: string, day: string, s: ServeWrite): Promise<void> {
  const batch = writeBatch(db);
  const { nextReview, ...answer } = s.answer;
  batch.set(doc(db, 'circles', cid, 'answers', `${uid}__${s.wid}`), {
    uid,
    wid: s.wid,
    ...answer,
    nextReview: nextReview ?? deleteField(),
  }, { merge: true });
  batch.set(
    doc(db, 'circles', cid, 'guests', `${uid}__${s.guestId}`),
    {
      uid,
      guestId: s.guestId,
      visits: s.visits,
      affinity: s.affinity,
      stage: s.stage,
      lastVisitDay: day,
      ...(s.unlocked ? { bestFriendAt: serverTimestamp() } : {}),
    },
    { merge: true },
  );
  if (s.coins > 0 || s.unlocked) {
    batch.set(
      doc(db, 'circles', cid, 'players', uid),
      {
        ...(s.coins > 0 ? { coins: increment(s.coins) } : {}),
        ...(s.unlocked ? { unlockedAnimals: arrayUnion(s.guestId) } : {}),
      },
      { merge: true },
    );
  }
  batch.set(dayRef(cid, uid, day), { served: { [String(s.index)]: s.ok } }, { merge: true });
  await batch.commit();
}

/** Buy a café upgrade with coins. Fails kindly if there aren't enough. */
export async function buyUpgrade(cid: string, uid: string, key: UpgradeKey): Promise<void> {
  const price = UPGRADES[key].price;
  const ref = doc(db, 'circles', cid, 'players', uid);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const p = toPlayer(snap.data() ?? {});
    if (p.upgrades?.[key]) return;
    if (p.coins < price) throw new Error(`You need ${price - p.coins} more coins.`);
    tx.set(ref, { coins: p.coins - price, upgrades: { [key]: true } }, { merge: true });
  });
}

/**
 * Claim a complete theme set's bonus, once. The caller checks the set is
 * complete; the rules only allow +100 with one new theme in claimedSets.
 */
export async function claimSet(cid: string, uid: string, theme: string): Promise<void> {
  const ref = doc(db, 'circles', cid, 'players', uid);
  await runTransaction(db, async (tx) => {
    const p = toPlayer((await tx.get(ref)).data() ?? {});
    if (p.claimedSets?.includes(theme)) return;
    tx.set(ref, { coins: p.coins + COINS.themeSetBonus, claimedSets: arrayUnion(theme) }, { merge: true });
  });
}

// ---------------------------------------------------------------------------
// Me: character and outfit

export interface CharacterChange {
  animal?: string;
  /** A guest id, or null to play as your own animal again. */
  playAs?: string | null;
  /** The whole outfit; replaces the old one. */
  look?: NonNullable<Player['look']>;
  /** Your own outfit, saved while playing as a guest. */
  ownLook?: NonNullable<Player['ownLook']>;
  /** Coins this change costs (a new outfit color). */
  cost?: number;
}

/** Save the player's character. Fails kindly if a paid change can't be afforded. */
export async function saveCharacter(cid: string, uid: string, c: CharacterChange): Promise<void> {
  const ref = doc(db, 'circles', cid, 'players', uid);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const coins = toPlayer(snap.data() ?? {}).coins;
    const cost = c.cost ?? 0;
    if (cost > coins) throw new Error(`You need ${cost - coins} more coins.`);
    const data: DocumentData = { coins: coins - cost };
    if (!snap.exists()) data.streak = 0;
    if (c.animal !== undefined) data.animal = c.animal;
    if (c.playAs !== undefined) data.playAs = c.playAs ?? deleteField();
    const clean = (o: object) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
    if (c.look !== undefined) data.look = clean(c.look);
    if (c.ownLook !== undefined) data.ownLook = clean(c.ownLook);
    // mergeFields replaces `look` whole, so a removed hat stays removed.
    tx.set(ref, data, { mergeFields: Object.keys(data) });
  });
}

// ---------------------------------------------------------------------------
// Shop and decorating

/** Who owns each One of a kind item in the circle: itemId → uid. */
export function watchUniqueOwners(cid: string, onData: (owners: Record<string, string>) => void, onError: OnError): Unsub {
  return onSnapshot(
    collection(db, 'circles', cid, 'unique'),
    (s) => onData(Object.fromEntries(s.docs.map((d) => [d.id, String(d.data().owner ?? '')]))),
    onError,
  );
}

/** Thrown when someone else already has a One of a kind item. */
export class TakenError extends Error {
  constructor(public owner: string) {
    super('Someone in your circle already has this one.');
  }
}

export interface BuyItem {
  id: string;
  price: number;
  rarity: string;
  /** Furniture goes straight into this café slot if it's empty. */
  slot?: string;
}

/**
 * Buy an item in one transaction: check coins, claim a One of a kind item
 * (fails if it's taken), take the coins, add it to `owned`, and place
 * furniture in its slot when the slot is empty. Resolves to true if placed.
 */
export async function buyItem(cid: string, uid: string, item: BuyItem): Promise<boolean> {
  const playerRef = doc(db, 'circles', cid, 'players', uid);
  const uniqueRef = doc(db, 'circles', cid, 'unique', item.id);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(playerRef);
    const unique = item.rarity === 'unique' ? await tx.get(uniqueRef) : null;
    const p = toPlayer(snap.data() ?? {});
    const owned = p.owned ?? [];
    if (owned.includes(item.id)) return false;
    if (unique?.exists()) throw new TakenError(String(unique.data().owner ?? ''));
    if (p.coins < item.price) throw new Error(`You need ${item.price - p.coins} more coins.`);
    const place = !!item.slot && !p.cafe?.[item.slot];
    tx.set(
      playerRef,
      {
        coins: p.coins - item.price,
        owned: [...owned, item.id],
        ...(place ? { cafe: { [item.slot!]: item.id } } : {}),
      },
      { merge: true },
    );
    if (unique) tx.set(uniqueRef, { owner: uid, at: serverTimestamp() });
    return place;
  });
}

/** Put an owned item in a café slot, or empty the slot (null). */
export async function placeItem(cid: string, uid: string, slot: string, itemId: string | null): Promise<void> {
  await setDoc(
    doc(db, 'circles', cid, 'players', uid),
    { cafe: { [slot]: itemId ?? deleteField() } },
    { merge: true },
  );
}

// ---------------------------------------------------------------------------
// Café street: nudges ("<from>__<to>", one per pair, rewritten each day)

export function watchNudges(cid: string, onData: (nudges: Nudge[]) => void, onError: OnError): Unsub {
  return onSnapshot(
    collection(db, 'circles', cid, 'nudges'),
    (s) =>
      onData(
        s.docs.map((d) => {
          const x = d.data();
          return { from: String(x.from ?? ''), to: String(x.to ?? ''), day: String(x.day ?? '') };
        }),
      ),
    onError,
  );
}

/** Nudge another member to post their words today. */
export async function sendNudge(cid: string, from: string, to: string, day: string): Promise<void> {
  await setDoc(doc(db, 'circles', cid, 'nudges', `${from}__${to}`), { from, to, day, at: serverTimestamp() });
}

/** Clear nudges once seen (the receiver dismissed the banner). */
export async function clearNudges(cid: string, nudges: readonly Nudge[]): Promise<void> {
  const batch = writeBatch(db);
  for (const n of nudges) batch.delete(doc(db, 'circles', cid, 'nudges', `${n.from}__${n.to}`));
  await batch.commit();
}

// ---------------------------------------------------------------------------
// Guest letters: circles/{cid}/letters/{uid}__{letterId}

export function watchMyLetters(cid: string, uid: string, onData: (letters: LetterDoc[]) => void, onError: OnError): Unsub {
  const q = query(collection(db, 'circles', cid, 'letters'), where('uid', '==', uid));
  return onSnapshot(
    q,
    (s) =>
      onData(
        s.docs.map((d) => {
          const x = d.data();
          return {
            letterId: d.id.split('__')[1] ?? d.id,
            uid: String(x.uid ?? ''),
            guestId: String(x.guestId ?? ''),
            templateId: String(x.templateId ?? ''),
            words: (x.words ?? {}) as LetterDoc['words'],
            day: String(x.day ?? ''),
            read: x.read === true,
          };
        }),
      ),
    onError,
  );
}

/** Deliver new letters. Ids are deterministic, so a repeat write (two tabs) changes nothing. */
export async function deliverLetters(cid: string, letters: readonly LetterDoc[]): Promise<void> {
  if (letters.length === 0) return;
  const batch = writeBatch(db);
  for (const l of letters) {
    const { letterId, ...data } = l;
    batch.set(doc(db, 'circles', cid, 'letters', `${l.uid}__${letterId}`), data);
  }
  await batch.commit();
}

export async function markLetterRead(cid: string, uid: string, letterId: string): Promise<void> {
  await updateDoc(doc(db, 'circles', cid, 'letters', `${uid}__${letterId}`), { read: true });
}
