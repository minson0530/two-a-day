/** Turn a thrown value into a short, friendly sentence for the UI. */
export function friendlyError(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : '';
  switch (code) {
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'You seem to be offline. Check your connection and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled.';
    case 'auth/unauthorized-domain':
      return 'This site isn’t allowed to sign in yet. Add it under Authentication → Settings → Authorized domains in Firebase.';
    case 'permission-denied':
      return 'You don’t have permission to do that.';
    default:
      return err instanceof Error && err.message && !code ? err.message : fallback;
  }
}
