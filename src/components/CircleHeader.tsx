import { useState, type FormEvent } from 'react';
import { CIRCLE_NAME_MAX, renameCircle } from '../lib/db';
import { friendlyError } from '../lib/errors';
import type { Circle } from '../lib/types';
import { CopyButton } from './CopyButton';

export function CircleHeader({ circle, uid }: { circle: Circle; uid: string }) {
  const [editing, setEditing] = useState(false);
  const isOwner = circle.owner === uid;
  const memberCount = circle.members.length;

  return (
    <section className="circle-header card stack" aria-label="Circle">
      {editing ? (
        <RenameForm circle={circle} onClose={() => setEditing(false)} />
      ) : (
        <div className="row circle-title-row">
          <h1 className="circle-name">{circle.name}</h1>
          {isOwner && (
            <button className="btn btn-ghost btn-small" onClick={() => setEditing(true)}>
              Rename
            </button>
          )}
        </div>
      )}
      <div className="row circle-meta">
        <span className="muted small">
          {memberCount} {memberCount === 1 ? 'member' : 'members'}
        </span>
        <span className="spacer" />
        <span className="small muted">Invite code</span>
        <code className="invite-code">{circle.code}</code>
        <CopyButton text={circle.code} />
      </div>
      {/* The circle streak goes here once the Board is built (step 7). */}
    </section>
  );
}

function RenameForm({ circle, onClose }: { circle: Circle; onClose: () => void }) {
  const [name, setName] = useState(circle.name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (name.trim() === circle.name) return onClose();
    setBusy(true);
    setError(undefined);
    try {
      await renameCircle(circle.id, name);
      onClose();
    } catch (err) {
      setError(friendlyError(err, 'We couldn’t rename the circle.'));
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <div className="field">
        <label htmlFor="rename-circle">Circle name</label>
        <input
          id="rename-circle"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={CIRCLE_NAME_MAX}
          autoFocus
        />
      </div>
      <div className="row">
        <button className="btn btn-primary" disabled={busy || !name.trim()}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
          Cancel
        </button>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
