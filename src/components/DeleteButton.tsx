// Two-tap delete: the first tap asks, the second deletes. No browser dialog.
import { useEffect, useState } from 'react';

export function DeleteButton({ onDelete, label = 'Delete' }: { onDelete: () => Promise<void>; label?: string }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);

  async function click() {
    if (!armed) return setArmed(true);
    setBusy(true);
    setError(undefined);
    try {
      await onDelete();
    } catch {
      setError('We couldn’t delete it. Please try again.');
      setBusy(false);
      setArmed(false);
    }
  }

  return (
    <div className="row">
      <button type="button" className={`btn btn-small ${armed ? 'btn-danger' : 'btn-ghost'}`} onClick={click} disabled={busy}>
        {busy ? 'Deleting…' : armed ? 'Tap again to delete (−10 coins)' : label}
      </button>
      {error && <span className="error small">{error}</span>}
    </div>
  );
}
