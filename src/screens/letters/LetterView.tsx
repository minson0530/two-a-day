// Reading a letter (design 10-letter): a ruled paper card in Patrick Hand,
// learned words underlined; tapping one shows its meaning below the letter.
import { useState } from 'react';
import { Character } from '../../art/Character';
import { guestCharacterProps } from '../../art/look';
import { getGuest } from '../../content/catalog';
import type { LetterDoc } from '../../game/letters';
import type { CircleData } from '../../hooks/useCircleData';
import { PlayButton } from '../../components/ui';
import { BackButton } from './Mailbox';
import { guestFrom, letterDate, letterLines } from './format';

interface Props {
  letter: LetterDoc;
  name: string;
  today: string;
  data: CircleData;
  onBack: () => void;
  onOpenInBook: (word: string) => void;
}

export function LetterView({ letter, name, today, data, onBack, onOpenInBook }: Props) {
  const [picked, setPicked] = useState<string>();
  const guest = getGuest(letter.guestId);
  if (!guest) return null;
  const lines = letterLines(letter, data.words, name, guest.name);
  const affinity = Math.round(data.guests.find((g) => g.guestId === guest.id)?.affinity ?? 0);
  const word = picked ? data.words.find((w) => w.id === picked) : undefined;
  const sense = word?.senses[0];
  // The last two lines are the sign-off ("See you soon," / "Gigi").
  const signFrom = Math.max(1, lines.length - 2);

  return (
    <div className="stack letter-page">
      <header className="guests-head">
        <BackButton label="Back to your mailbox" onClick={onBack} />
        <div className="grow">
          <h1 className="h1">From {guest.name}</h1>
          <p className="sub">
            {letterDate(letter.day, today)} · {guestFrom(guest.theme)}
          </p>
        </div>
        <span className="tag letter-heart" aria-label={`${affinity}% friendship`}>
          ♥ {affinity}%
        </span>
      </header>

      <article className="letter-paper" aria-label={`Letter from ${guest.name}`}>
        <span className="letter-stamp" aria-hidden="true">
          <Character {...guestCharacterProps(guest)} crop="head" size={64} />
        </span>
        {lines.map((line, i) => (
          <p key={i} className={`letter-line${i >= signFrom ? ' sign' : ''}`}>
            {line.map((p, k) =>
              'text' in p ? (
                <span key={k}>{p.text}</span>
              ) : (
                <button
                  key={k}
                  type="button"
                  className={`letter-word${picked === p.wid ? ' picked' : ''}`}
                  onClick={() => setPicked(picked === p.wid ? undefined : p.wid)}
                  aria-expanded={picked === p.wid}
                >
                  {p.word}
                </button>
              ),
            )}
          </p>
        ))}
      </article>

      {word && sense && (
        <section className="letter-meaning" aria-live="polite">
          <div className="letter-meaning-head">
            <span className="letter-meaning-word">{word.word}</span>
            <span className="muted">{sense.pos}</span>
            <span className="grow" />
            <PlayButton src={word.audio} word={word.word} />
          </div>
          <p>{sense.def}</p>
          <button type="button" className="link-btn letter-open-book" onClick={() => onOpenInBook(word.word)}>
            Open in recipe book
          </button>
        </section>
      )}

      <p className="muted center small">Tap an underlined word to see what it means.</p>
    </div>
  );
}
