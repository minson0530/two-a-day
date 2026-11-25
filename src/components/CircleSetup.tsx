import { useState, type FormEvent } from 'react';
import { CIRCLE_NAME_MAX, createCircle, joinCircle } from '../lib/db';
import { friendlyError } from '../lib/errors';

interface Props {
  uid: string;
  /** Called with the circle id after creating or joining. */
  onDone: (circleId: string) => void;
  onCancel?: () => void;
}

export function CircleSetup({ uid, onDone, onCancel }: Props) {
  return (
    <div className="stack">
      {onCancel ? (
        <div className="row">
          <h2 className="section-title">Add a circle</h2>
          <span className="spacer" />
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      ) : (
        <div className="stack welcome">
          <h2 className="section-title">Welcome! Let’s find your circle.</h2>
          <p className="muted">
            A circle is a small group of friends or family who share words. Start one and send the
            invite code, or join with a code someone sent you.
          </p>
        </div>
      )}
      <JoinForm uid={uid} onDone={onDone} />
      <CreateForm uid={uid} onDone={onDone} />
    </div>
  );
}

function CreateForm({ uid, onDone }: { uid: string; onDone: (id: string) => void }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      onDone(await createCircle(uid, name));
    } catch (err) {
      setError(friendlyError(err, 'We couldn’t create the circle.'));
      setBusy(false);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h3 className="card-title">Start a circle</h3>
      <div className="field">
        <label htmlFor="circle-name">Circle name</label>
        <input
          id="circle-name"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={CIRCLE_NAME_MAX}
          placeholder="The word nerds"
          autoComplete="off"
        />
      </div>
      <button className="btn btn-primary" disabled={busy || !name.trim()}>
        {busy ? 'Creating…' : 'Create circle'}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

function JoinForm({ uid, onDone }: { uid: string; onDone: (id: string) => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      const { id } = await joinCircle(uid, code);
      onDone(id);
    } catch (err) {
      setError(friendlyError(err, 'We couldn’t join that circle.'));
      setBusy(false);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h3 className="card-title">Join with a code</h3>
      <div className="field">
        <label htmlFor="invite-code">Invite code</label>
        <input
          id="invite-code"
          className="input input-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={9}
          placeholder="K7QM2X"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
        />
      </div>
      <button className="btn btn-primary" disabled={busy || !code.trim()}>
        {busy ? 'Joining…' : 'Join circle'}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
