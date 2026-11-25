import {
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { auth } from './firebase';

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

// Popups are often blocked or unsupported on mobile; fall back to a redirect.
const REDIRECT_FALLBACK = new Set([
  'auth/popup-blocked',
  'auth/operation-not-supported-in-this-environment',
  'auth/web-storage-unsupported',
]);

export async function signInWithGoogle(): Promise<void> {
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    const code = (err as { code?: string }).code ?? '';
    if (REDIRECT_FALLBACK.has(code)) {
      await signInWithRedirect(auth, provider);
      return;
    }
    throw err;
  }
}

/** Surface any error from a redirect sign-in that just completed. */
export function completeRedirectSignIn(): Promise<unknown> {
  return getRedirectResult(auth);
}

export function signOut(): Promise<void> {
  return fbSignOut(auth);
}

export function onAuthChange(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}
