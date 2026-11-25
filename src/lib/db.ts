// All Firestore access lives here.
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from './firebase';
import type { UserProfile } from './types';

// ---------------------------------------------------------------------------
// Users

/** Create users/{uid} from the Google profile on first sign-in. */
export async function ensureUserProfile(user: User): Promise<void> {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, {
    name: user.displayName ?? user.email?.split('@')[0] ?? 'Friend',
    photoURL: user.photoURL ?? null,
    createdAt: serverTimestamp(),
  });
}

export function profileFromUser(user: User): UserProfile {
  return {
    uid: user.uid,
    name: user.displayName ?? user.email?.split('@')[0] ?? 'Friend',
    photoURL: user.photoURL ?? null,
  };
}
