// The guest's speech bubble: who they are, whose word it is, and the order.
import type { ReactNode } from 'react';
import type { Question } from '../../game/quiz';

interface Props {
  title: string;
  /** "a word from Sis", "back for a word you missed"… */
  from: string;
  question: Question;
  bestFriendTest?: boolean;
  /** Replaces the order, e.g. the guest's reply after serving. */
  children?: ReactNode;
}

export function OrderBubble({ title, from, question, bestFriendTest, children }: Props) {
  return (
    <section className="order-bubble" aria-live="polite">
      <p className="order-who">
        {title} · {from}
        {bestFriendTest && <span className="tag tag-gold order-test">Best friend test</span>}
      </p>
      <p className="order-text">{children ?? <OrderText q={question} bestFriendTest={bestFriendTest} />}</p>
    </section>
  );
}

function OrderText({ q, bestFriendTest }: { q: Question; bestFriendTest?: boolean }) {
  const def = <b>{q.def}</b>;
  if (bestFriendTest) {
    return <>“I’d love to be best friends. Can you write the word that means {def}?”</>;
  }
  switch (q.format) {
    case 1:
      return <>“What does <b>{q.word}</b> mean?”</>;
    case 2:
      return <>“Hi! Can I get a word that means {def}?”</>;
    case 3:
      return (
        <>
          “Which word fits here? <b>{q.sentence}</b>”
        </>
      );
    case 4:
      return <>“Can you spell the word that means {def}?”</>;
    case 5:
      return <>“Can you write the word that means {def}?”</>;
  }
}
