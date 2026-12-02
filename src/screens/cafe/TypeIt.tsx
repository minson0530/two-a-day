// Level 5 and the Best friend test: type the word.
import { useState, type FormEvent } from 'react';

interface Props {
  word: string;
  reveal?: { answer: string; picked: string };
  disabled?: boolean;
  /** Shown as a placeholder, e.g. the first letter from the hint jar. */
  placeholder?: string;
  onSubmit: (typed: string) => void;
}

export function TypeIt({ reveal, disabled, placeholder = 'Type the word', onSubmit }: Props) {
  const [text, setText] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) onSubmit(text);
  };
  return (
    <form className="type-it" onSubmit={submit}>
      <label className="visually-hidden" htmlFor="type-it">
        Your answer
      </label>
      <input
        id="type-it"
        className="input type-it-input"
        value={reveal ? reveal.picked : text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled || !!reveal}
        autoFocus
      />
      <button type="submit" className="btn btn-primary" disabled={disabled || !!reveal || !text.trim()}>
        Serve
      </button>
    </form>
  );
}
