// First visit to Me: pick one of the 3 starter animals.
import { useState } from 'react';
import { Character } from '../../art/Character';
import { characterProps } from '../../art/look';
import { STARTER_ANIMALS } from '../../game/config';
import { STARTER_OUTFIT, type StarterAnimal } from '../../game/wardrobe';

interface Props {
  onPick: (animal: StarterAnimal) => Promise<void>;
}

export function StarterPick({ onPick }: Props) {
  const [choice, setChoice] = useState<StarterAnimal>('bear');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function start() {
    setBusy(true);
    setError(undefined);
    try {
      await onPick(choice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t save that. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <header>
        <p className="sub">Welcome to your café</p>
        <h1 className="h1">Pick your barista</h1>
      </header>
      <p className="muted">You can dress them up any time. Guests who become best friends can be played too.</p>
      <div className="starter-grid" role="radiogroup" aria-label="Starter animals">
        {STARTER_ANIMALS.map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={choice === a}
            className={`starter-card${choice === a ? ' on' : ''}`}
            onClick={() => setChoice(a)}
          >
            <Character {...characterProps(a, STARTER_OUTFIT)} size={96} />
            <span>{a[0]!.toUpperCase() + a.slice(1)}</span>
          </button>
        ))}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="btn btn-primary btn-block btn-big" onClick={start} disabled={busy}>
        {busy ? 'Saving…' : `Start as the ${choice}`}
      </button>
    </div>
  );
}
