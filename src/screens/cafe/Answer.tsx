// The answer area for each quiz format.
import { isTypedRight, type Question } from '../../game/quiz';
import { ChoiceGrid } from './ChoiceGrid';
import { LetterTiles } from './LetterTiles';
import { TypeIt } from './TypeIt';

interface Props {
  question: Question;
  /** Wrong picks before a Try again. */
  ruledOut?: string[];
  reveal?: { answer: string; picked: string };
  disabled?: boolean;
  onAnswer: (picked: string, ok: boolean) => void;
}

export function Answer({ question: q, ruledOut, reveal, disabled, onAnswer }: Props) {
  switch (q.format) {
    case 1:
    case 2:
    case 3:
      return (
        <ChoiceGrid
          choices={q.choices}
          long={q.format === 1}
          ruledOut={ruledOut}
          reveal={reveal}
          disabled={disabled}
          onPick={(c) => onAnswer(c, c === q.answer)}
        />
      );
    case 4:
      return (
        <LetterTiles
          tiles={q.tiles}
          answer={q.answer}
          reveal={reveal && { answer: q.answer, picked: reveal.picked }}
          disabled={disabled}
          onSubmit={(s) => onAnswer(s, s === q.answer)}
        />
      );
    case 5:
      return <TypeIt word={q.word} reveal={reveal} disabled={disabled} onSubmit={(s) => onAnswer(s, isTypedRight(s, q.word))} />;
  }
}
