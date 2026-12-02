// New recipes: study other members' words one card at a time (SPEC 1b).
import { useEffect, useState } from 'react';
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { Character } from '../../art/Character';
import { playerCharacterProps } from '../../art/look';
import { newRecipes, studyReward } from '../../game/today';
import { BackHeader, CoinPill } from '../../components/ui';
import { friendlyError } from '../../lib/errors';
import { RecipeCard } from './RecipeCard';

interface Props {
  data: CircleData;
  uid: string;
  today: string;
  onStudy: (wid: string) => Promise<number>;
  onBack: () => void;
}

export function NewRecipes({ data, uid, today, onStudy, onBack }: Props) {
  const list = newRecipes(data.words, data.menu, uid);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [earned, setEarned] = useState<number | null>(null);

  // Studied words leave the list; keep the index in range.
  const i = list.length ? Math.min(index, list.length - 1) : 0;
  const word = list[i];

  useEffect(() => {
    if (earned === null) return;
    const t = setTimeout(() => setEarned(null), 2200);
    return () => clearTimeout(t);
  }, [earned]);

  const reward = studyReward(data.menu, data.words, uid, today);
  const from = word ? nameOf(data.members, word.by) : '';

  async function gotIt() {
    if (!word) return;
    setBusy(true);
    setError(undefined);
    try {
      setEarned(await onStudy(word.id));
      setFlipped(false);
    } catch (err) {
      setError(friendlyError(err, 'We couldn’t save that. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  const later = () => {
    setFlipped(false);
    setIndex((i + 1) % Math.max(1, list.length));
  };

  return (
    <div className="stack">
      <BackHeader
        title="New recipes"
        sub={word ? `${i + 1} of ${list.length} · from ${from}` : 'All caught up'}
        onBack={onBack}
        right={<CoinPill coins={data.player.coins} />}
      />

      {earned !== null && (
        <p className="toast" role="status">
          {earned > 0 ? `Added to your menu · +${earned} coins` : 'Added to your menu'}
        </p>
      )}

      {!word ? (
        <div className="empty stack-sm">
          <p>
            <strong>No new recipes right now.</strong>
          </p>
          <p>When someone in your circle posts a word, it shows up here.</p>
          <button type="button" className="btn" onClick={onBack}>
            Back to Today
          </button>
        </div>
      ) : (
        <>
          <div className="barista-bubble">
            <Character {...playerCharacterProps(data.player)} size={92} />
            <p className="bubble">Learn it today. Guests can order it tomorrow!</p>
          </div>

          <RecipeCard
            word={word}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
            srcLabel={word.src ? `${from} found it in ${word.src}` : `From ${from}`}
          />

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="button" className="btn btn-primary btn-block btn-big" onClick={gotIt} disabled={busy}>
            {busy ? 'Saving…' : reward > 0 ? `Got it · +${reward} coins` : 'Got it'}
          </button>
          <div className="row-2">
            <button type="button" className="btn" onClick={() => setFlipped((f) => !f)}>
              Flip card
            </button>
            <button type="button" className="btn" onClick={later} disabled={list.length < 2}>
              Later
            </button>
          </div>
          {list.length > 1 && (
            <div className="pager" aria-hidden="true">
              {list.map((w, k) => (
                <span key={w.id} className={k === i ? 'on' : ''} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
