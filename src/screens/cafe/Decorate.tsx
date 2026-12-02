// Decorate mode: tap a spot in the café, pick one of your items for it.
import { useState } from 'react';
import { ItemArt } from '../../art/ItemArt';
import type { Slot } from '../../art/registry';
import { catalog } from '../../content/catalog';
import { Sheet } from '../../components/Sheet';
import type { Player } from '../../lib/types';
import { CafeScene, SLOT_LABEL } from './CafeScene';

interface Props {
  player: Player;
  onPlace: (slot: Slot, itemId: string | null) => Promise<void>;
  onDone: () => void;
}

export function Decorate({ player, onPlace, onDone }: Props) {
  const [slot, setSlot] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const owned = new Set(player.owned ?? []);
  const choices = slot ? catalog.items.filter((i) => i.kind === 'furniture' && i.slot === slot && owned.has(i.id)) : [];
  const current = slot ? player.cafe?.[slot] : undefined;

  async function place(itemId: string | null) {
    if (!slot) return;
    setBusy(true);
    setError(undefined);
    try {
      await onPlace(slot, itemId);
      setSlot(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t save that. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <CafeScene player={player} onSlot={setSlot} />
      <p className="cafe-note">Tap a spot to choose what goes there. Guests visit when your café has things they like.</p>
      <button type="button" className="btn btn-primary btn-block" onClick={onDone}>
        Done
      </button>
      {slot && (
        <Sheet title={SLOT_LABEL[slot]} onClose={() => setSlot(null)}>
          {choices.length === 0 ? (
            <p className="empty">You don’t have anything for this spot yet. Look in the shop!</p>
          ) : (
            <div className="place-grid">
              {choices.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`wear-card${current === item.id ? ' on' : ''}`}
                  aria-pressed={current === item.id}
                  disabled={busy}
                  onClick={() => place(item.id)}
                >
                  <span className="wear-art">
                    <ItemArt item={item} size={48} />
                  </span>
                  <span className="wear-name">{item.name}</span>
                </button>
              ))}
            </div>
          )}
          {current && (
            <button type="button" className="btn btn-block" disabled={busy} onClick={() => place(null)}>
              Leave this spot empty
            </button>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </Sheet>
      )}
    </>
  );
}
