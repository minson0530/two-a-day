// A flip card: front = word + sound, back = meanings, examples, who/where, Korean.
import type { KeyboardEvent } from 'react';
import type { Word } from '../../lib/types';
import { SenseList, WordHead, WordTags } from '../../components/WordCard';
import { PlayButton } from '../../components/ui';

interface Props {
  word: Pick<Word, 'word' | 'ipa' | 'audio' | 'senses' | 'ko' | 'src'>;
  flipped: boolean;
  onFlip: () => void;
  srcLabel?: string;
  /** Badge on the card's corner. */
  label?: string;
}

export function RecipeCard({ word, flipped, onFlip, srcLabel, label = 'New recipe' }: Props) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onFlip();
    }
  };

  return (
    <article
      className={`card recipe-card${flipped ? ' flipped' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={flipped ? `${word.word}: meaning shown. Tap to hide.` : `${word.word}. Tap to see the meaning.`}
      onClick={(e) => {
        // The ▶ button plays sound; it shouldn't flip the card.
        if ((e.target as HTMLElement).closest('.play-btn')) return;
        onFlip();
      }}
      onKeyDown={onKey}
    >
      <span className="card-label">{label}</span>
      {flipped ? (
        <>
          <WordHead w={word} />
          <hr className="dashed" />
          <SenseList senses={word.senses} numbered />
          <WordTags ko={word.ko} srcLabel={srcLabel} />
        </>
      ) : (
        <div className="recipe-front">
          <div className="word-title">
            <h3 className="headword big">{word.word}</h3>
            <PlayButton src={word.audio} word={word.word} />
          </div>
          {word.ipa && <p className="word-meta">/{word.ipa.replace(/^\/|\/$/g, '')}/</p>}
          <p className="muted">Tap to see the meaning</p>
        </div>
      )}
    </article>
  );
}
