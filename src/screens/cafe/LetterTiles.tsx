// Level 4: tap shuffled letter tiles in order to spell the word.
import { useState } from 'react';

interface Props {
  tiles: string[];
  /** The letters to spell (no spaces), for the number of slots. */
  answer: string;
  reveal?: { answer: string; picked: string };
  disabled?: boolean;
  onSubmit: (spelled: string) => void;
}

export function LetterTiles({ tiles, answer, reveal, disabled, onSubmit }: Props) {
  const [picked, setPicked] = useState<number[]>([]);
  const spelled = reveal ? reveal.picked : picked.map((i) => tiles[i]).join('');
  const locked = disabled || !!reveal;

  function tap(i: number) {
    if (locked || picked.includes(i)) return;
    const next = [...picked, i];
    setPicked(next);
    if (next.length === answer.length) onSubmit(next.map((k) => tiles[k]).join(''));
  }

  return (
    <div className="stack-sm">
      <div
        className={`spell-slots${reveal ? (reveal.picked === reveal.answer ? ' right' : ' wrong') : ''}`}
        aria-label={spelled ? `Spelled so far: ${spelled}` : 'Nothing spelled yet'}
        aria-live="polite"
      >
        {Array.from({ length: answer.length }, (_, k) => (
          <span key={k} className="spell-slot">
            {spelled[k] ?? ''}
          </span>
        ))}
      </div>
      <div className="tiles" role="group" aria-label="Letter tiles">
        {tiles.map((t, i) => (
          <button
            key={i}
            type="button"
            className="tile"
            disabled={locked || picked.includes(i)}
            onClick={() => tap(i)}
            aria-label={`Letter ${t}`}
          >
            {t}
          </button>
        ))}
      </div>
      {!locked && (
        <div className="row tiles-actions">
          <button type="button" className="btn btn-small" onClick={() => setPicked(picked.slice(0, -1))} disabled={!picked.length}>
            Undo
          </button>
          <button type="button" className="btn btn-small btn-ghost" onClick={() => setPicked([])} disabled={!picked.length}>
            Start over
          </button>
        </div>
      )}
    </div>
  );
}
