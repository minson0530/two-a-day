// One guest book card: a met guest's portrait and hearts, or a "?" with a hint.
import { Character } from '../../art/Character';
import { guestCharacterProps } from '../../art/look';
import type { Guest } from '../../content/schema';
import type { BookEntry } from '../../game/guestbook';

export function GuestCard({ entry, onOpen }: { entry: BookEntry<Guest>; onOpen: () => void }) {
  const { guest, status } = entry;
  const pct = Math.round(entry.affinity);
  if (status === 'unmet') {
    return (
      <button type="button" className={`guest-card unmet${guest.rare ? ' rare' : ''}`} onClick={onOpen}>
        <span className="guest-q" aria-hidden="true">
          {guest.rare ? '★' : '?'}
        </span>
        <span className="guest-name">{guest.rare ? 'Rare' : '???'}</span>
        <span className="guest-hint">{guest.hint}</span>
      </button>
    );
  }
  const full = status === 'can-play';
  return (
    <button
      type="button"
      className={`guest-card${guest.rare ? ' rare' : ''}`}
      onClick={onOpen}
      aria-label={`${guest.name}, ${pct}% friendship`}
    >
      <span className="guest-face">
        <Character {...guestCharacterProps(guest)} crop="head" size={58} />
      </span>
      <span className="guest-name">{guest.name}</span>
      <span className={`guest-hearts${full ? ' full' : ''}`} aria-hidden="true">
        <span className="guest-heart">♥</span>
        <span className="guest-bar">
          <span style={{ width: `${pct}%` }} />
        </span>
        <span className="guest-pct">{pct}%</span>
      </span>
      {full ? (
        <span className="tag tag-coral">Can play</span>
      ) : status === 'test-ready' ? (
        <span className="tag tag-gold">Test ready</span>
      ) : entry.isNew ? (
        <span className="guest-new">New!</span>
      ) : null}
    </button>
  );
}
