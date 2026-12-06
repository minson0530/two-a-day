// A sheet opened from the circle name: switch circles, invite code, rename,
// start or join another circle, sign out.
import { useEffect, useRef } from 'react';
import type { Circle } from '../lib/types';
import { CircleHeader } from './CircleHeader';
import { UserMenu } from './UserMenu';
import type { User } from 'firebase/auth';

interface Props {
  user: User;
  circles: Circle[];
  current: Circle;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onClose: () => void;
  onHowToPlay: () => void;
}

export function CirclePanel({ user, circles, current, onSelect, onAdd, onClose, onHowToPlay }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        ref={ref}
        className="sheet stack"
        role="dialog"
        aria-modal="true"
        aria-label="Your circle"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row">
          <h2 className="h2">Your circle</h2>
          <span className="spacer" />
          <button type="button" className="btn btn-ghost btn-small" onClick={onClose}>
            Close
          </button>
        </div>

        <CircleHeader circle={current} uid={user.uid} />

        {circles.length > 1 && (
          <div className="stack-sm" role="radiogroup" aria-label="Switch circle">
            <p className="field-label">Switch circle</p>
            {circles.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={c.id === current.id}
                className={`circle-option${c.id === current.id ? ' on' : ''}`}
                onClick={() => {
                  onSelect(c.id);
                  onClose();
                }}
              >
                {c.name}
                <span className="muted small">
                  {c.members.length} {c.members.length === 1 ? 'member' : 'members'}
                </span>
              </button>
            ))}
          </div>
        )}

        <button type="button" className="btn btn-block" onClick={onAdd}>
          Start or join another circle
        </button>
        <button type="button" className="btn btn-ghost btn-block" onClick={onHowToPlay}>
          How to play
        </button>
        <div className="row">
          <span className="muted small">Signed in as {user.displayName ?? user.email}</span>
          <span className="spacer" />
          <UserMenu user={user} />
        </div>
      </div>
    </div>
  );
}
