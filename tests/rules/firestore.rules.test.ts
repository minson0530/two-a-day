// Firestore rules tests. Run with `npm run test:rules` (starts the emulator).
// Every rule in firestore.rules has at least one allow and one deny case.
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  arrayUnion,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  increment,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env: RulesTestEnvironment;

// alice owns circle c1, bob is a member, carol is signed in but not a member.
const db = (uid: string | null): Firestore =>
  (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore() as unknown as Firestore;
const alice = () => db('alice');
const bob = () => db('bob');
const carol = () => db('carol');
const anon = () => db(null);

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-two-a-day',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});

afterAll(async () => {
  await env?.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const fs = ctx.firestore() as unknown as Firestore;
    await setDoc(doc(fs, 'users/alice'), { name: 'Alice', photoURL: null });
    await setDoc(doc(fs, 'circles/c1'), {
      name: 'Fam',
      code: 'K7QM2X',
      owner: 'alice',
      members: ['alice', 'bob'],
      bricks: 3,
    });
    await setDoc(doc(fs, 'circles/c1/words/w1'), { word: 'ubiquitous', by: 'alice', day: '2026-12-01' });
    await setDoc(doc(fs, 'circles/c1/answers/bob__w1'), { uid: 'bob', wid: 'w1', level: 1 });
    await setDoc(doc(fs, 'circles/c1/players/bob'), { coins: 100 });
    await setDoc(doc(fs, 'circles/c1/menu/bob__w1'), { uid: 'bob', wid: 'w1', studiedDay: '2026-12-01' });
    await setDoc(doc(fs, 'circles/c1/guests/bob__gigi'), { uid: 'bob', guestId: 'gigi', affinity: 10 });
    await setDoc(doc(fs, 'circles/c1/days/bob__2026-12-01'), { guests: [], served: [], shop: [] });
    await setDoc(doc(fs, 'circles/c1/unique/kenya-pride-drum'), { owner: 'alice' });
  });
});

// ---------------------------------------------------------------------------

describe('users/{uid}', () => {
  it('any signed-in user can read', async () => {
    await assertSucceeds(getDoc(doc(carol(), 'users/alice')));
  });
  it('signed-out users cannot read', async () => {
    await assertFails(getDoc(doc(anon(), 'users/alice')));
  });
  it('a user can write their own doc', async () => {
    await assertSucceeds(setDoc(doc(bob(), 'users/bob'), { name: 'Bob', photoURL: null }));
  });
  it("a user cannot write someone else's doc", async () => {
    await assertFails(setDoc(doc(bob(), 'users/alice'), { name: 'Hacked' }));
  });
});

// ---------------------------------------------------------------------------

describe('circles/{cid}', () => {
  const newCircle = (owner: string, members: string[], extra: object = {}) => ({
    name: 'New circle',
    code: 'ABCDEF',
    owner,
    members,
    bricks: 0,
    createdAt: serverTimestamp(),
    ...extra,
  });

  it('any signed-in user can read (to look up an invite code)', async () => {
    await assertSucceeds(getDocs(query(collection(carol(), 'circles'), where('code', '==', 'K7QM2X'))));
  });
  it('signed-out users cannot read', async () => {
    await assertFails(getDoc(doc(anon(), 'circles/c1')));
  });

  it('create: allowed as owner with members == [me]', async () => {
    await assertSucceeds(setDoc(doc(carol(), 'circles/c2'), newCircle('carol', ['carol'])));
  });
  it('create: denied when owner is someone else', async () => {
    await assertFails(setDoc(doc(carol(), 'circles/c2'), newCircle('alice', ['carol'])));
  });
  it('create: denied when adding other members', async () => {
    await assertFails(setDoc(doc(carol(), 'circles/c2'), newCircle('carol', ['carol', 'bob'])));
  });
  it('create: denied with extra fields or starting bricks', async () => {
    await assertFails(setDoc(doc(carol(), 'circles/c2'), newCircle('carol', ['carol'], { admin: true })));
    await assertFails(setDoc(doc(carol(), 'circles/c2'), newCircle('carol', ['carol'], { bricks: 50 })));
  });

  it('update: the owner may rename', async () => {
    await assertSucceeds(updateDoc(doc(alice(), 'circles/c1'), { name: 'Family' }));
  });
  it('update: a member who is not the owner may not rename', async () => {
    await assertFails(updateDoc(doc(bob(), 'circles/c1'), { name: 'Bob land' }));
  });
  it('update: the owner may not change the code with the name', async () => {
    await assertFails(updateDoc(doc(alice(), 'circles/c1'), { name: 'Family', code: 'ZZZZZZ' }));
  });
  it('update: the owner may not set an empty name', async () => {
    await assertFails(updateDoc(doc(alice(), 'circles/c1'), { name: '' }));
  });

  it('join: a signed-in user may add themself', async () => {
    await assertSucceeds(updateDoc(doc(carol(), 'circles/c1'), { members: arrayUnion('carol') }));
  });
  it('join: may not add someone else', async () => {
    await assertFails(updateDoc(doc(carol(), 'circles/c1'), { members: arrayUnion('dave') }));
  });
  it('join: may not remove anyone', async () => {
    await assertFails(updateDoc(doc(carol(), 'circles/c1'), { members: ['alice', 'carol'] }));
    await assertFails(updateDoc(doc(bob(), 'circles/c1'), { members: ['bob'] }));
  });
  it('join: may not change other keys at the same time', async () => {
    await assertFails(updateDoc(doc(carol(), 'circles/c1'), { members: arrayUnion('carol'), name: 'Mine' }));
  });

  it('bricks: a member may add exactly one', async () => {
    await assertSucceeds(updateDoc(doc(bob(), 'circles/c1'), { bricks: increment(1) }));
  });
  it('bricks: no jumps, no shrinking, no outsiders', async () => {
    await assertFails(updateDoc(doc(bob(), 'circles/c1'), { bricks: increment(5) }));
    await assertFails(updateDoc(doc(bob(), 'circles/c1'), { bricks: increment(-1) }));
    await assertFails(updateDoc(doc(carol(), 'circles/c1'), { bricks: increment(1) }));
  });

  it('delete: the owner may delete', async () => {
    await assertSucceeds(deleteDoc(doc(alice(), 'circles/c1')));
  });
  it('delete: a member may not', async () => {
    await assertFails(deleteDoc(doc(bob(), 'circles/c1')));
  });
});

// ---------------------------------------------------------------------------

describe('circles/{cid}/words', () => {
  const word = (by: string) => ({ word: 'serendipity', by, day: '2026-12-01', senses: [] });

  it('members can read', async () => {
    await assertSucceeds(getDoc(doc(bob(), 'circles/c1/words/w1')));
  });
  it('non-members cannot read', async () => {
    await assertFails(getDoc(doc(carol(), 'circles/c1/words/w1')));
  });
  it('members can create with by == me', async () => {
    await assertSucceeds(setDoc(doc(bob(), 'circles/c1/words/w2'), word('bob')));
  });
  it('members cannot post as someone else', async () => {
    await assertFails(setDoc(doc(bob(), 'circles/c1/words/w2'), word('alice')));
  });
  it('non-members cannot create', async () => {
    await assertFails(setDoc(doc(carol(), 'circles/c1/words/w2'), word('carol')));
  });
  it('the author can update and delete', async () => {
    await assertSucceeds(updateDoc(doc(alice(), 'circles/c1/words/w1'), { ko: '어디에나 있는' }));
    await assertSucceeds(deleteDoc(doc(alice(), 'circles/c1/words/w1')));
  });
  it('others cannot update or delete, and the author cannot hand it over', async () => {
    await assertFails(updateDoc(doc(bob(), 'circles/c1/words/w1'), { ko: 'x' }));
    await assertFails(deleteDoc(doc(bob(), 'circles/c1/words/w1')));
    await assertFails(updateDoc(doc(alice(), 'circles/c1/words/w1'), { by: 'bob' }));
  });
});

// ---------------------------------------------------------------------------

describe('circles/{cid}/answers', () => {
  it('members can read', async () => {
    await assertSucceeds(getDoc(doc(alice(), 'circles/c1/answers/bob__w1')));
  });
  it('non-members cannot read', async () => {
    await assertFails(getDoc(doc(carol(), 'circles/c1/answers/bob__w1')));
  });
  it('a member can create their own answer', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'circles/c1/answers/alice__w9'), { uid: 'alice', wid: 'w9', level: 1 }));
  });
  it('and update it as the level changes', async () => {
    await assertSucceeds(updateDoc(doc(bob(), 'circles/c1/answers/bob__w1'), { level: 2 }));
  });
  it("cannot write someone else's answer (id or uid)", async () => {
    await assertFails(setDoc(doc(alice(), 'circles/c1/answers/bob__w9'), { uid: 'alice', wid: 'w9', level: 1 }));
    await assertFails(setDoc(doc(alice(), 'circles/c1/answers/alice__w9'), { uid: 'bob', wid: 'w9', level: 1 }));
    await assertFails(updateDoc(doc(alice(), 'circles/c1/answers/bob__w1'), { level: 5 }));
  });
  it('level must be 1-5', async () => {
    await assertFails(updateDoc(doc(bob(), 'circles/c1/answers/bob__w1'), { level: 6 }));
    await assertFails(updateDoc(doc(bob(), 'circles/c1/answers/bob__w1'), { level: 0 }));
  });
  it('answers cannot be deleted', async () => {
    await assertFails(deleteDoc(doc(bob(), 'circles/c1/answers/bob__w1')));
  });
});

// ---------------------------------------------------------------------------

describe('circles/{cid}/players', () => {
  it('members can read', async () => {
    await assertSucceeds(getDoc(doc(alice(), 'circles/c1/players/bob')));
  });
  it('non-members cannot read', async () => {
    await assertFails(getDoc(doc(carol(), 'circles/c1/players/bob')));
  });
  it('a member can create their own player doc', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'circles/c1/players/alice'), { coins: 0, animal: 'bear' }));
  });
  it("cannot create someone else's, or start rich", async () => {
    await assertFails(setDoc(doc(alice(), 'circles/c1/players/carol'), { coins: 0 }));
    await assertFails(setDoc(doc(alice(), 'circles/c1/players/alice'), { coins: 500 }));
    await assertFails(setDoc(doc(carol(), 'circles/c1/players/carol'), { coins: 0 }));
  });
  it('coins can go up by up to 60 in one write', async () => {
    await assertSucceeds(updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: increment(60) }));
  });
  it('coins can go down (spending)', async () => {
    await assertSucceeds(updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: increment(-80) }));
  });
  it('coins cannot jump by more than 60 or go below 0', async () => {
    await assertFails(updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: increment(61) }));
    await assertFails(updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: -1 }));
  });
  it("cannot edit someone else's player doc", async () => {
    await assertFails(updateDoc(doc(alice(), 'circles/c1/players/bob'), { coins: 0 }));
  });
  it('a theme set bonus: +100 coins while adding one theme to claimedSets', async () => {
    await assertSucceeds(
      updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: increment(100), claimedSets: arrayUnion('paris') }),
    );
  });
  it('a set bonus pays once, and claimedSets never shrinks', async () => {
    await assertSucceeds(updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: increment(100), claimedSets: arrayUnion('paris') }));
    // claiming paris again adds nothing, so +100 is too much
    await assertFails(updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: increment(100), claimedSets: arrayUnion('paris') }));
    await assertFails(updateDoc(doc(bob(), 'circles/c1/players/bob'), { claimedSets: [] }));
  });
  it('cannot claim more than 100, or two sets at once for 200', async () => {
    await assertFails(updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: increment(101), claimedSets: arrayUnion('kenya') }));
    await assertFails(
      updateDoc(doc(bob(), 'circles/c1/players/bob'), { coins: increment(200), claimedSets: arrayUnion('kenya', 'korean') }),
    );
  });
});

// ---------------------------------------------------------------------------

describe('circles/{cid}/menu, guests and days (owner-prefixed ids)', () => {
  it('members can read', async () => {
    await assertSucceeds(getDoc(doc(alice(), 'circles/c1/menu/bob__w1')));
    await assertSucceeds(getDoc(doc(alice(), 'circles/c1/guests/bob__gigi')));
    await assertSucceeds(getDoc(doc(alice(), 'circles/c1/days/bob__2026-12-01')));
  });
  it('non-members cannot read', async () => {
    await assertFails(getDoc(doc(carol(), 'circles/c1/menu/bob__w1')));
    await assertFails(getDoc(doc(carol(), 'circles/c1/guests/bob__gigi')));
    await assertFails(getDoc(doc(carol(), 'circles/c1/days/bob__2026-12-01')));
  });
  it('the owning user can write', async () => {
    await assertSucceeds(setDoc(doc(bob(), 'circles/c1/menu/bob__w2'), { uid: 'bob', wid: 'w2' }));
    await assertSucceeds(updateDoc(doc(bob(), 'circles/c1/guests/bob__gigi'), { affinity: 20 }));
    await assertSucceeds(setDoc(doc(bob(), 'circles/c1/days/bob__2026-12-02'), { guests: [], served: [], shop: [] }));
    await assertSucceeds(deleteDoc(doc(bob(), 'circles/c1/menu/bob__w1')));
  });
  it('other members cannot write', async () => {
    await assertFails(setDoc(doc(alice(), 'circles/c1/menu/bob__w2'), { uid: 'bob', wid: 'w2' }));
    await assertFails(updateDoc(doc(alice(), 'circles/c1/guests/bob__gigi'), { affinity: 99 }));
    await assertFails(setDoc(doc(alice(), 'circles/c1/days/bob__2026-12-02'), { guests: [] }));
    await assertFails(deleteDoc(doc(alice(), 'circles/c1/menu/bob__w1')));
  });
  it('the uid field must match the id prefix', async () => {
    await assertFails(setDoc(doc(alice(), 'circles/c1/menu/alice__w2'), { uid: 'bob', wid: 'w2' }));
    await assertFails(setDoc(doc(alice(), 'circles/c1/guests/alice__gigi'), { uid: 'bob', guestId: 'gigi' }));
  });
  it('a member who left cannot keep writing', async () => {
    await assertFails(setDoc(doc(carol(), 'circles/c1/days/carol__2026-12-01'), { guests: [] }));
  });
});

// ---------------------------------------------------------------------------

describe('circles/{cid}/unique (One of a kind)', () => {
  it('members can read', async () => {
    await assertSucceeds(getDoc(doc(bob(), 'circles/c1/unique/kenya-pride-drum')));
  });
  it('non-members cannot read', async () => {
    await assertFails(getDoc(doc(carol(), 'circles/c1/unique/kenya-pride-drum')));
  });
  it('a member can claim an untaken item as themself', async () => {
    await assertSucceeds(setDoc(doc(bob(), 'circles/c1/unique/paris-croissant-case'), { owner: 'bob', at: serverTimestamp() }));
  });
  it('cannot claim for someone else', async () => {
    await assertFails(setDoc(doc(bob(), 'circles/c1/unique/paris-croissant-case'), { owner: 'alice' }));
  });
  it('a taken item cannot be overwritten, changed or released', async () => {
    await assertFails(setDoc(doc(bob(), 'circles/c1/unique/kenya-pride-drum'), { owner: 'bob' }));
    await assertFails(updateDoc(doc(alice(), 'circles/c1/unique/kenya-pride-drum'), { owner: 'bob' }));
    await assertFails(deleteDoc(doc(alice(), 'circles/c1/unique/kenya-pride-drum')));
  });
  it('buying in a transaction: claim + pay together', async () => {
    const fs = bob();
    await assertSucceeds(
      runTransaction(fs, async (tx) => {
        const claim = doc(fs, 'circles/c1/unique/toronto-cn-tower');
        if ((await tx.get(claim)).exists()) throw new Error('Taken');
        tx.set(claim, { owner: 'bob', at: serverTimestamp() });
        tx.update(doc(fs, 'circles/c1/players/bob'), { coins: increment(-60) });
      }),
    );
  });
});

describe('circles/{cid}/letters', () => {
  const letter = (uid: string) => ({ uid, guestId: 'gigi', templateId: 'warm-cup', words: { adj: 'w1' }, day: '2026-12-06', read: false });
  it('a member writes and reads their own letters, and marks them read', async () => {
    await assertSucceeds(setDoc(doc(bob(), 'circles/c1/letters/bob__gigi-2026-12-06'), letter('bob')));
    await assertSucceeds(updateDoc(doc(bob(), 'circles/c1/letters/bob__gigi-2026-12-06'), { read: true }));
    await assertSucceeds(getDocs(query(collection(bob(), 'circles/c1/letters'), where('uid', '==', 'bob'))));
  });
  it('cannot write letters for someone else; non-members cannot read', async () => {
    await assertFails(setDoc(doc(bob(), 'circles/c1/letters/alice__gigi-2026-12-06'), letter('alice')));
    await assertFails(setDoc(doc(bob(), 'circles/c1/letters/bob__gigi-2026-12-06'), letter('alice')));
    await assertFails(setDoc(doc(carol(), 'circles/c1/letters/carol__gigi-2026-12-06'), letter('carol')));
    await assertFails(getDocs(collection(carol(), 'circles/c1/letters')));
  });
});

describe('circles/{cid}/nudges (café street)', () => {
  const nudge = (from: string, to: string, extra = {}) => ({ from, to, day: '2026-12-02', at: serverTimestamp(), ...extra });
  it('a member can nudge another member, and again on a later day', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'circles/c1/nudges/alice__bob'), nudge('alice', 'bob')));
    await assertSucceeds(setDoc(doc(alice(), 'circles/c1/nudges/alice__bob'), nudge('alice', 'bob', { day: '2026-12-03' })));
  });
  it('members can read nudges; non-members cannot', async () => {
    await assertSucceeds(getDocs(collection(bob(), 'circles/c1/nudges')));
    await assertFails(getDocs(collection(carol(), 'circles/c1/nudges')));
  });
  it('cannot nudge as someone else, yourself, a non-member, or with the wrong id or extra fields', async () => {
    await assertFails(setDoc(doc(bob(), 'circles/c1/nudges/alice__bob'), nudge('alice', 'bob')));
    await assertFails(setDoc(doc(alice(), 'circles/c1/nudges/alice__alice'), nudge('alice', 'alice')));
    await assertFails(setDoc(doc(alice(), 'circles/c1/nudges/alice__carol'), nudge('alice', 'carol')));
    await assertFails(setDoc(doc(alice(), 'circles/c1/nudges/alice__bob'), nudge('alice', 'carol')));
    await assertFails(setDoc(doc(alice(), 'circles/c1/nudges/alice__bob'), nudge('alice', 'bob', { coins: 5 })));
    await assertFails(setDoc(doc(carol(), 'circles/c1/nudges/carol__bob'), nudge('carol', 'bob')));
  });
  it('the receiver or the sender can clear a nudge; nobody else', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const fs = ctx.firestore() as unknown as Firestore;
      await setDoc(doc(fs, 'circles/c1/nudges/alice__bob'), nudge('alice', 'bob'));
      await setDoc(doc(fs, 'circles/c1/nudges/bob__alice'), nudge('bob', 'alice'));
    });
    await assertFails(deleteDoc(doc(carol(), 'circles/c1/nudges/alice__bob')));
    await assertSucceeds(deleteDoc(doc(bob(), 'circles/c1/nudges/alice__bob')));
    await assertSucceeds(deleteDoc(doc(bob(), 'circles/c1/nudges/bob__alice')));
  });
});

describe('anything else', () => {
  it('unknown collections are denied', async () => {
    await assertFails(setDoc(doc(alice(), 'secrets/x'), { a: 1 }));
    await assertFails(setDoc(doc(alice(), 'circles/c1/other/x'), { a: 1 }));
  });
});

// ---------------------------------------------------------------------------
// The app's real write batches (same shape as src/lib/db.ts postWord / studyWord).

describe('app writes', () => {
  const postBatch = (fs: Firestore, uid: string, wid: string, coins = 10, extra: object = {}) => {
    const batch = writeBatch(fs);
    batch.set(doc(fs, `circles/c1/words/${wid}`), {
      word: 'candid',
      senses: [{ pos: 'adjective', def: 'honest', ex: [] }],
      source: 'mw-learners',
      distractors: { words: ['a'], defs: ['b'] },
      by: uid,
      day: '2026-12-02',
      at: serverTimestamp(),
    });
    batch.update(doc(fs, 'circles/c1'), { bricks: increment(1) });
    batch.set(doc(fs, `circles/c1/players/${uid}`), { coins: increment(coins), ...extra }, { merge: true });
    batch.set(doc(fs, `circles/c1/menu/${uid}__${wid}`), {
      uid,
      wid,
      studiedDay: '2026-12-02',
      studiedAt: serverTimestamp(),
    });
    return batch.commit();
  };

  it('posting a word: first post creates the player doc', async () => {
    await assertSucceeds(postBatch(alice(), 'alice', 'w5'));
  });
  it('posting a word: second post with a 7-day streak bonus (+40)', async () => {
    await assertSucceeds(postBatch(bob(), 'bob', 'w6', 40, { streak: 7, lastFullDay: '2026-12-02' }));
  });
  it('posting a word: a non-member cannot', async () => {
    await assertFails(postBatch(carol(), 'carol', 'w7'));
  });

  it('studying a recipe: menu doc + 2 coins', async () => {
    const fs = bob();
    const batch = writeBatch(fs);
    batch.set(doc(fs, 'circles/c1/menu/bob__w1'), { uid: 'bob', wid: 'w1', studiedDay: '2026-12-02', studiedAt: serverTimestamp() });
    batch.set(doc(fs, 'circles/c1/players/bob'), { coins: increment(2) }, { merge: true });
    await assertSucceeds(batch.commit());
  });
  it("studying: cannot put words on someone else's menu", async () => {
    const fs = bob();
    const batch = writeBatch(fs);
    batch.set(doc(fs, 'circles/c1/menu/alice__w1'), { uid: 'alice', wid: 'w1', studiedDay: '2026-12-02' });
    await assertFails(batch.commit());
  });
});
