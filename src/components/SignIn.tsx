import { useState } from 'react';
import { signInWithGoogle } from '../lib/auth';
import { friendlyError } from '../lib/errors';

export function SignIn({ initialError }: { initialError?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);

  async function handleClick() {
    setBusy(true);
    setError(undefined);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(friendlyError(err, 'Sign-in didn’t work. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="center-screen">
      <div className="signin stack">
        <p className="signin-mark" aria-hidden="true">2</p>
        <h1 className="headword">Two a Day</h1>
        <p className="muted">
          Post two new words a day with your circle, then get quizzed on theirs.
        </p>
        <button className="btn btn-primary btn-block" onClick={handleClick} disabled={busy}>
          {busy ? 'Signing in…' : 'Continue with Google'}
        </button>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
