// My café: today's guests come in one at a time and order a word.
import { useMemo, useState } from 'react';
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { COINS } from '../../game/config';
import type { ServeResult } from '../../game/cafe';
import type { Question } from '../../game/quiz';
import { isBestFriendTest } from '../../game/cafe';
import { CoinPill } from '../../components/ui';
import type { CafeDay } from '../../lib/types';
import { CafeScene } from './CafeScene';
import { OrderBubble } from './OrderBubble';
import { Answer } from './Answer';
import { ServeFeedback } from './ServeFeedback';
import { affinityOf, guestTitle, questionFor, seatsOf, type Seat } from './context';

export interface CafeScreenProps {
  uid: string;
  /** Seeds today's questions (the circle id). */
  seed: string;
  today: string;
  data: CircleData;
  day: CafeDay | null;
  /** Save one serve; resolves to what changed. */
  onServe: (seat: Seat, ok: boolean) => Promise<ServeResult>;
  onGoToday: () => void;
}

/** One guest's turn: the question as asked, and the result once saved. */
interface Turn {
  seat: Seat;
  question: Question;
  bestFriendTest: boolean;
  picked: string;
  ok: boolean;
  result?: ServeResult;
}

export function CafeScreen({ uid, seed, today, data, day, onServe, onGoToday }: CafeScreenProps) {
  const [turn, setTurn] = useState<Turn | null>(null);
  const [error, setError] = useState<string>();
  const seats = useMemo(() => (day ? seatsOf(day, data.words) : []), [day, data.words]);
  const current = turn?.seat ?? seats.find((s) => s.served === undefined);
  const affinity = current ? affinityOf(data, current.guest.id) : 0;
  const bestFriendTest = turn?.bestFriendTest ?? isBestFriendTest(affinity);
  const question = useMemo(
    () => turn?.question ?? (current ? questionFor(seed, today, current, data) : null),
    // Rebuild only for a new guest; the level must not change mid-turn.
    [turn, current?.index, seed, today],
  );

  const title = `${nameOf(data.members, uid)}’s Café`;
  const tips = seats.filter((s) => s.served).length;
  const position = current ? seats.indexOf(seats.find((s) => s.index === current.index)!) + 1 : seats.length;

  async function answer(picked: string, ok: boolean) {
    if (!current || !question) return;
    const t: Turn = { seat: current, question, bestFriendTest, picked, ok };
    setTurn(t);
    setError(undefined);
    try {
      setTurn({ ...t, result: await onServe(current, ok) });
    } catch {
      setTurn(null);
      setError('We couldn’t save that. Check your connection and try again.');
    }
  }

  const header = (
    <header className="cafe-head">
      <div className="cafe-head-text">
        <h1 className="h1">{title}</h1>
        {seats.length > 0 && (
          <p className="sub">{current ? `Guest ${position} of ${seats.length} today` : 'Everyone is served'}</p>
        )}
      </div>
      <div className="pills">
        <CoinPill coins={data.player.coins} />
      </div>
    </header>
  );

  if (seats.length === 0) {
    return (
      <div className="stack cafe">
        {header}
        <CafeScene player={data.player} />
        <div className="order-bubble">
          <p className="order-text">Your café is quiet today. Study new recipes to get guests tomorrow.</p>
        </div>
        <button type="button" className="btn btn-primary btn-block" onClick={onGoToday}>
          Go to Today
        </button>
      </div>
    );
  }

  if (!current || !question) {
    return (
      <div className="stack cafe">
        {header}
        <CafeScene player={data.player} tips={tips} />
        <div className="order-bubble">
          <p className="order-text">That’s everyone for today. See you tomorrow!</p>
        </div>
      </div>
    );
  }

  const from =
    current.visit.kind === 'review'
      ? 'back for a word you missed'
      : current.word.by === uid
        ? 'one of your words'
        : `a word from ${nameOf(data.members, current.word.by)}`;
  const served = turn?.result;

  return (
    <div className="stack cafe">
      {header}
      <CafeScene player={data.player} guest={current.guest} tips={tips} mood={served ? (turn.ok ? 'happy' : 'sad') : 'idle'} />
      <OrderBubble title={guestTitle(current.guest)} from={from} question={question} bestFriendTest={bestFriendTest}>
        {served ? turn.ok ? '“Thank you! That’s just right.”' : <>“That’s okay! It was <b>{question.word}</b>. I’ll come back for it.”</> : undefined}
      </OrderBubble>

      <Answer
        key={current.index}
        question={question}
        reveal={turn ? { answer: question.answer, picked: turn.picked } : undefined}
        disabled={!!turn}
        onAnswer={answer}
      />

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {served ? (
        <ServeFeedback
          turn={{ ...turn, result: served }}
          guestName={current.guest.name}
          isLast={seats.every((s) => s.index === current.index || s.served !== undefined)}
          onNext={() => setTurn(null)}
        />
      ) : (
        <p className="cafe-note">
          Right answer: +{COINS.rightAnswer} tip. Serve all {seats.length}: +{COINS.allGuestsServedBonus} bonus.
        </p>
      )}
    </div>
  );
}
