// Four cup buttons: words (levels 2–3) or meanings (level 1).
const CUPS = ['pink', 'sky', 'gold', 'mint'] as const;

interface Props {
  choices: string[];
  /** Meanings are long, so they stack in one column. */
  long?: boolean;
  /** Choices already ruled out (wrong picks before a retry). */
  ruledOut?: string[];
  /** After serving: the right answer and what was picked. */
  reveal?: { answer: string; picked: string };
  disabled?: boolean;
  onPick: (choice: string) => void;
}

export function ChoiceGrid({ choices, long, ruledOut = [], reveal, disabled, onPick }: Props) {
  return (
    <div className={`choice-grid${long ? ' long' : ''}`} role="group" aria-label="Choices">
      {choices.map((c, i) => {
        const state = reveal ? (c === reveal.answer ? ' right' : c === reveal.picked ? ' wrong' : ' faded') : ruledOut.includes(c) ? ' wrong faded' : '';
        return (
          <button
            key={c}
            type="button"
            className={`choice${state}`}
            disabled={disabled || !!reveal || ruledOut.includes(c)}
            onClick={() => onPick(c)}
          >
            <Cup color={CUPS[i % CUPS.length]!} />
            <span>{c}</span>
          </button>
        );
      })}
    </div>
  );
}

function Cup({ color }: { color: (typeof CUPS)[number] }) {
  return (
    <svg className={`cup cup-${color}`} viewBox="0 0 30 22" width="30" height="22" aria-hidden="true">
      <path d="M2 3h20l-2.5 16a2 2 0 0 1-2 1.7H6.5a2 2 0 0 1-2-1.7L2 3Z" fill="currentColor" />
      <path d="M21.5 7h2.5a3.5 3.5 0 0 1 0 7h-3" fill="none" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}
