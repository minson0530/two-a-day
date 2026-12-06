// Theme sets (design 11-sets): progress on each theme, and the 100-coin bonus.
import { GuideLink } from '../guide/GuideLink';
import { useState } from 'react';
import { shade } from '../../art/color';
import { catalog, getTheme } from '../../content/catalog';
import { canClaim, SET_BONUS, setProgress, SWATCHES, type SetProgress } from '../../game/sets';
import { ownedItems, unlockedGuestIds } from '../../game/wardrobe';
import type { CircleData } from '../../hooks/useCircleData';
import { CoinPill } from '../../components/ui';
import { BackButton } from '../letters/Mailbox';

interface Props {
  data: CircleData;
  onBack: () => void;
  onSeeItems: (theme: string) => void;
  onClaim: (theme: string) => Promise<void>;
}

/** Claimable first, then closest to complete, then sets already paid out. */
function order(p: SetProgress): number {
  return canClaim(p) ? 2 : p.claimed ? -1 : p.owned / Math.max(1, p.total);
}

export function SetsScreen({ data, onBack, onSeeItems, onClaim }: Props) {
  const { player } = data;
  const [busy, setBusy] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const owned = new Set(ownedItems(player, unlockedGuestIds(player, data.guests), catalog.guests, data.guests));
  const sets = setProgress(catalog.themes, catalog.items, owned, player.claimedSets).sort((a, b) => order(b) - order(a));

  async function claim(p: SetProgress) {
    setBusy(p.theme);
    setError(undefined);
    try {
      await onClaim(p.theme);
      setMessage(`+${SET_BONUS} coins for the ${p.name} set!`);
    } catch {
      setError('We couldn’t claim that. Please try again.');
    } finally {
      setBusy(undefined);
    }
  }

  return (
    <div className="stack sets">
      <header className="guests-head">
        <BackButton label="Back to the shop" onClick={onBack} />
        <div className="grow">
          <h1 className="h1">Theme sets</h1>
          <p className="sub">{SET_BONUS} coins for each full set</p>
        </div>
        <CoinPill coins={player.coins} />
      </header>

      {message && (
        <p className="toast" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {sets.map((p) => (
        <SetCard key={p.theme} p={p} busy={busy === p.theme} onClaim={() => claim(p)} onSeeItems={() => onSeeItems(p.theme)} />
      ))}

      <p className="center">
        <GuideLink to="sets" />
      </p>
    </div>
  );
}

function SetCard({ p, busy, onClaim, onSeeItems }: { p: SetProgress; busy: boolean; onClaim: () => void; onSeeItems: () => void }) {
  const t = getTheme(p.theme)!;
  const colors = [t.colors.a, t.colors.b, t.colors.c, t.colors.d, shade(t.colors.b, -0.3)].slice(0, SWATCHES);
  const pct = Math.round((p.owned / Math.max(1, p.total)) * 100);
  return (
    <section className={`card set-card${canClaim(p) ? ' claimable' : ''}`}>
      <div className="set-head">
        <h2 className="card-title">{p.name}</h2>
        {p.complete ? <span className="tag tag-mint">Complete</span> : <span className="tag tag-gold">Reward: {SET_BONUS}</span>}
      </div>
      <div className="set-swatches" aria-hidden="true">
        {colors.map((c, i) => (
          <span key={i} className="set-swatch" style={{ background: i < p.swatches ? c : undefined }} />
        ))}
      </div>
      <div className="set-progress">
        <span
          className={`set-bar${p.complete ? ' done' : ''}`}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={p.total}
          aria-valuenow={p.owned}
          aria-label={`${p.name}: ${p.owned} of ${p.total} owned`}
        >
          <span style={{ width: `${pct}%` }} />
        </span>
        <span className="set-count">
          {p.owned} of {p.total} owned
        </span>
      </div>
      <div className="set-foot">
        {canClaim(p) ? (
          <button type="button" className="btn btn-gold" onClick={onClaim} disabled={busy}>
            {busy ? 'Claiming…' : `Claim ${SET_BONUS} coins`}
          </button>
        ) : p.claimed ? (
          <span className="muted">Bonus claimed. Well done!</span>
        ) : (
          <span className="muted">{p.total - p.owned} more to get</span>
        )}
        <button type="button" className="link-btn set-see" onClick={onSeeItems}>
          See items
        </button>
      </div>
    </section>
  );
}
