// Practice: free flashcards from the recipe book. No coins, no level change.
import { useState } from 'react';
import type { BookEntry } from '../../game/today';
import type { Member } from '../../lib/types';
import { nameOf } from '../../hooks/useCircleData';
import { BackHeader } from '../../components/ui';
import { RecipeCard } from '../recipes/RecipeCard';

interface Props {
  entries: BookEntry[];
  members: Member[];
  uid: string;
  onBack: () => void;
}

export function Practice({ entries, members, uid, onBack }: Props) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knew, setKnew] = useState(0);

  const total = entries.length;
  const done = i >= total;
  const entry = entries[i];

  const next = (gotIt: boolean) => {
    if (gotIt) setKnew((k) => k + 1);
    setFlipped(false);
    setI((x) => x + 1);
  };
  const restart = () => {
    setI(0);
    setKnew(0);
    setFlipped(false);
  };

  return (
    <div className="stack">
      <BackHeader
        title="Practice"
        sub={done ? 'All done' : `${i + 1} of ${total} · just for practice`}
        onBack={onBack}
      />

      {total === 0 ? (
        <p className="empty">No words to practice. Pick a different filter in your recipe book.</p>
      ) : done || !entry ? (
        <div className="card stack-sm center">
          <p className="h2">
            You knew {knew} of {total}
          </p>
          <p className="muted">{knew === total ? 'Wonderful!' : 'Nice work. Practice makes perfect.'}</p>
          <button type="button" className="btn btn-primary btn-block" onClick={restart}>
            Practice again
          </button>
          <button type="button" className="btn btn-block" onClick={onBack}>
            Back to recipe book
          </button>
        </div>
      ) : (
        <>
          <RecipeCard
            word={entry.word}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
            label="Practice"
            srcLabel={
              entry.word.by === uid
                ? entry.word.src
                  ? `You found it in ${entry.word.src}`
                  : 'Your word'
                : entry.word.src
                  ? `${nameOf(members, entry.word.by)} found it in ${entry.word.src}`
                  : `From ${nameOf(members, entry.word.by)}`
            }
          />
          {!flipped ? (
            <button type="button" className="btn btn-primary btn-block btn-big" onClick={() => setFlipped(true)}>
              Show the meaning
            </button>
          ) : (
            <div className="row-2">
              <button type="button" className="btn btn-mint btn-big" onClick={() => next(true)}>
                I knew it
              </button>
              <button type="button" className="btn btn-big" onClick={() => next(false)}>
                Not yet
              </button>
            </div>
          )}
          <p className="muted small center">No coins here. It’s just for practice.</p>
        </>
      )}
    </div>
  );
}
