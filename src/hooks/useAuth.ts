import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { completeRedirectSignIn, onAuthChange } from '../lib/auth';
import { ensureUserProfile } from '../lib/db';
import { friendlyError } from '../lib/errors';

export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out'; error?: string }
  | { status: 'signed-in'; user: User; profileError?: string };

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    let redirectError: string | undefined;
    completeRedirectSignIn().catch((err: unknown) => {
      redirectError = friendlyError(err, 'Sign-in didn’t finish. Please try again.');
      setState((s) => (s.status === 'signed-out' ? { status: 'signed-out', error: redirectError } : s));
    });

    return onAuthChange((user) => {
      if (!user) {
        setState({ status: 'signed-out', error: redirectError });
        return;
      }
      setState({ status: 'signed-in', user });
      ensureUserProfile(user).catch((err: unknown) => {
        setState((s) =>
          s.status === 'signed-in' && s.user.uid === user.uid
            ? { ...s, profileError: friendlyError(err, 'We couldn’t save your profile.') }
            : s,
        );
      });
    });
  }, []);

  return state;
}
