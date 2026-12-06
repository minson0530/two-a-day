// The rule book: one collapsible section per part of the game.
import { useEffect, useRef } from 'react';
import { BackButton } from '../letters/Mailbox';
import { GUIDE, type GuideId } from './sections';

export function GuideScreen({ section, onBack }: { section?: GuideId; onBack: () => void }) {
  const target = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (section) target.current?.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [section]);

  return (
    <div className="stack guide">
      <header className="guests-head">
        <BackButton label="Back" onClick={onBack} />
        <div className="grow">
          <h1 className="h1">How to play</h1>
          <p className="sub">Tap a topic to read more.</p>
        </div>
      </header>

      {GUIDE.map((s) => (
        <details
          key={s.id}
          id={`guide-${s.id}`}
          className="card guide-section"
          open={s.id === section}
          ref={s.id === section ? target : undefined}
        >
          <summary>
            <span className="guide-title">{s.title}</span>
            <span className="guide-teaser">{s.teaser}</span>
          </summary>
          <div className="guide-body">{s.body}</div>
        </details>
      ))}

      <p className="muted small center">Questions? Ask your circle. Someone has probably wondered too!</p>
    </div>
  );
}
