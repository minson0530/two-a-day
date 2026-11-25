import { useState } from 'react';
import type { User } from 'firebase/auth';
import { signOut } from '../lib/auth';
import { friendlyError } from '../lib/errors';
import { Avatar } from './Avatar';

export function UserMenu({ user }: { user: User }) {
  const [error, setError] = useState<string>();
  return (
    <div className="row user-menu">
      <Avatar name={user.displayName ?? ''} photoURL={user.photoURL} />
      <button
        className="btn btn-ghost small"
        onClick={() => signOut().catch((e: unknown) => setError(friendlyError(e)))}
      >
        Sign out
      </button>
      {error && <span className="error small">{error}</span>}
    </div>
  );
}
