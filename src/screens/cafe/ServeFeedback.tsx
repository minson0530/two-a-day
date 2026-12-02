// After a serve: the tip, the guest's heart meter, the recipe card after a
// wrong answer, and the Next button.
import { useState } from 'react';
import type { ServeResult } from '../../game/cafe';
import type { Word } from '../../lib/types';
import { RecipeCard } from '../recipes/RecipeCard';

interface Props {
  turn: { ok: boolean; result: ServeResult };
  guestName: string;
  word: Word;
  /** "From Sis", "Sis found it in a novel"… */
  srcLabel?: string;
  isLast: boolean;
  onNext: () => void;
}

export function ServeFeedback({ turn, guestName, word, srcLabel, isLast, onNext }: Props) {
  const { ok, result } = turn;
  const [flipped, setFlipped] = useState(true);
  return (
    <div className="stack-sm serve-feedback">
      {(result.tip > 0 || result.bonus > 0) && (
        <p className="toast" role="status">
          {result.tip > 0 && `+${result.tip} tip`}
          {result.tip > 0 && result.bonus > 0 && ' · '}
          {result.bonus > 0 && `+${result.bonus} bonus: everyone served right!`}
        </p>
      )}
      <Hearts name={guestName} affinity={result.affinity} />
      {result.unlocked && (
        <p className="notice unlock-note" role="status">
          You passed the Best friend test! {guestName} is your best friend now and can be played on the Me screen.
        </p>
      )}
      {!ok && (
        <>
          <RecipeCard word={word} flipped={flipped} onFlip={() => setFlipped(!flipped)} srcLabel={srcLabel} label="Recipe" />
          <p className="muted center">This word will come back for review soon.</p>
        </>
      )}
      <button type="button" className="btn btn-primary btn-block" onClick={onNext} autoFocus>
        {isLast ? 'Finish' : 'Next guest'}
      </button>
    </div>
  );
}

export function Hearts({ name, affinity }: { name: string; affinity: number }) {
  const pct = Math.round(affinity);
  return (
    <div className="hearts" aria-label={`${name}: ${pct}% friendship`}>
      <span className="hearts-label">♥ {name}</span>
      <span className="hearts-bar">
        <span style={{ width: `${pct}%` }} />
      </span>
      <span className="hearts-pct">{pct}%</span>
    </div>
  );
}
