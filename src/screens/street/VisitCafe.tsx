// Another member's café, read-only.
import { StreakPill } from '../../components/ui';
import type { Player } from '../../lib/types';
import { CafeScene } from '../cafe/CafeScene';

export function VisitCafe({ name, player, streak, onBack }: { name: string; player: Player; streak: number; onBack: () => void }) {
  return (
    <div className="stack">
      <header className="guests-head">
        <button type="button" className="back-btn" onClick={onBack} aria-label="Back to the street">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="grow">
          <p className="sub">Visiting</p>
          <h1 className="h1">{name}’s café</h1>
        </div>
        {streak > 0 && <StreakPill days={streak} />}
      </header>
      <CafeScene player={player} />
      <p className="muted center">Have a look around! Only {name} can change things here.</p>
    </div>
  );
}
