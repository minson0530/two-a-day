// Guest book: every guest in the catalog, met or not, with theme filters.
import { GuideLink } from '../guide/GuideLink';
import { useMemo, useState } from 'react';
import { catalog } from '../../content/catalog';
import { bookCounts, guestBook } from '../../game/guestbook';
import { unlockedGuestIds } from '../../game/wardrobe';
import type { CircleData } from '../../hooks/useCircleData';
import { Chips } from '../../components/ui';
import { poolFor } from '../cafe/context';
import { GuestCard } from './GuestCard';
import { GuestSheet } from './GuestSheet';

interface Props {
  cafeName: string;
  today: string;
  data: CircleData;
  onBack: () => void;
}

const THEMES = [
  { id: 'all', label: 'All' },
  ...catalog.themes.filter((t) => t.id !== 'basic').map((t) => ({ id: t.id, label: t.name.split(' ')[0]! })),
];

export function GuestBook({ cafeName, today, data, onBack }: Props) {
  const [theme, setTheme] = useState('all');
  const [openId, setOpenId] = useState<string>();
  const entries = useMemo(() => {
    const unlocked = unlockedGuestIds(data.player, data.guests);
    const pool = new Set(poolFor(data.player).map((g) => g.id));
    return guestBook(catalog.guests, data.guests, unlocked, pool, today);
  }, [data.player, data.guests, today]);
  const counts = bookCounts(entries);
  const shown = entries.filter((e) => theme === 'all' || e.guest.theme === theme);
  const open = entries.find((e) => e.guest.id === openId);

  return (
    <div className="stack guests">
      <header className="guests-head">
        <button type="button" className="back-btn" onClick={onBack} aria-label="Back to your café">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="grow">
          <p className="sub">{cafeName}</p>
          <h1 className="h1">Guest book</h1>
        </div>
      </header>
      <span className="tag tag-mint guests-count">
        {counts.met} of {counts.total} met · {counts.best} best {counts.best === 1 ? 'friend' : 'friends'}
      </span>

      <Chips options={THEMES} value={theme} onChange={setTheme} label="Theme" />

      {shown.length === 0 ? (
        <p className="empty">No guests in this theme yet. More are coming!</p>
      ) : (
        <div className="guest-grid">
          {shown.map((e) => (
            <GuestCard key={e.guest.id} entry={e} onOpen={() => setOpenId(e.guest.id)} />
          ))}
        </div>
      )}

      <p className="center">
        <GuideLink to="friends" label="How friendship works" />
      </p>

      {open && <GuestSheet entry={open} onClose={() => setOpenId(undefined)} />}
    </div>
  );
}
