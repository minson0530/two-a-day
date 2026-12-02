// Café upgrades: bought once with coins, kept forever.
import { useState } from 'react';
import { Sheet } from '../../components/Sheet';
import { CoinPill } from '../../components/ui';
import { UPGRADES } from '../../game/config';
import type { UpgradeKey, Upgrades } from '../../lib/types';

const INFO: Record<UpgradeKey, { name: string; text: string }> = {
  hintJar: { name: 'Hint jar', text: 'Once a day, see the first letter of a word.' },
  tryAgain: { name: 'Try again', text: 'Once a day, get a second try after a wrong answer.' },
  extraSeat: { name: 'Extra seat', text: 'One more review guest each day, from tomorrow.' },
};

interface Props {
  coins: number;
  owned: Upgrades;
  onBuy: (key: UpgradeKey) => Promise<void>;
  onClose: () => void;
}

export function UpgradesSheet({ coins, owned, onBuy, onClose }: Props) {
  const [busy, setBusy] = useState<UpgradeKey | null>(null);
  const [error, setError] = useState<string>();

  async function buy(key: UpgradeKey) {
    setBusy(key);
    setError(undefined);
    try {
      await onBuy(key);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t buy that. Please try again.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <Sheet title="Café upgrades" onClose={onClose}>
      <div className="row">
        <span className="muted">You have</span>
        <CoinPill coins={coins} />
      </div>
      {(Object.keys(INFO) as UpgradeKey[]).map((key) => {
        const price = UPGRADES[key].price;
        return (
          <div key={key} className="card upgrade-row">
            <div className="grow">
              <p className="card-title">{INFO[key].name}</p>
              <p className="muted small">{INFO[key].text}</p>
            </div>
            {owned[key] ? (
              <span className="tag tag-mint">Owned</span>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-small"
                disabled={busy !== null || coins < price}
                onClick={() => buy(key)}
                aria-label={`Buy ${INFO[key].name} for ${price} coins`}
              >
                {busy === key ? 'Buying…' : `${price} coins`}
              </button>
            )}
          </div>
        );
      })}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </Sheet>
  );
}
