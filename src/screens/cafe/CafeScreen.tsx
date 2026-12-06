// My café: today's guests come in one at a time and order a word.
import { GuideLink } from '../guide/GuideLink';
import { useMemo, useState } from 'react';
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { COINS } from '../../game/config';
import { isBestFriendTest, type ServeResult } from '../../game/cafe';
import { exampleHint, jarHint, type Question } from '../../game/quiz';
import { CoinPill } from '../../components/ui';
import type { CafeDay, UpgradeKey } from '../../lib/types';
import { CafeScene } from './CafeScene';
import { OrderBubble } from './OrderBubble';
import { Answer } from './Answer';
import { ServeFeedback } from './ServeFeedback';
import { CafeHelpers } from './CafeHelpers';
import { UpgradesSheet } from './UpgradesSheet';
import { DaySummary } from './DaySummary';
import { Decorate } from './Decorate';
import type { Slot } from '../../art/registry';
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
  /** Mark today's hint jar or Try again as used. */
  onUseUpgrade: (which: 'hintUsed' | 'retryUsed') => Promise<void>;
  onBuy: (key: UpgradeKey) => Promise<void>;
  /** Put an owned item in a café slot, or empty it. */
  onPlace: (slot: Slot, itemId: string | null) => Promise<void>;
  onGoToday: () => void;
  onOpenGuestBook: () => void;
  onOpenMailbox: () => void;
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

/** Help shown for the current guest only. */
interface Helps {
  example: boolean;
  jar: boolean;
  /** A wrong pick waiting on "Try again?" */
  offer?: string;
  retried: boolean;
  ruledOut: string[];
}

const NO_HELP: Helps = { example: false, jar: false, retried: false, ruledOut: [] };

export function CafeScreen(props: CafeScreenProps) {
  const { uid, seed, today, data, day, onServe, onUseUpgrade, onBuy, onPlace, onGoToday, onOpenGuestBook, onOpenMailbox } = props;
  const unread = data.letters.filter((l) => !l.read).length;
  const [decorating, setDecorating] = useState(false);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [helps, setHelps] = useState<Helps>(NO_HELP);
  const [sheet, setSheet] = useState(false);
  const [error, setError] = useState<string>();
  const seats = useMemo(() => (day ? seatsOf(day, data.words) : []), [day, data.words]);
  const current = turn?.seat ?? seats.find((s) => s.served === undefined);
  const bestFriendTest = turn?.bestFriendTest ?? (current ? isBestFriendTest(affinityOf(data, current.guest.id)) : false);
  const question = useMemo(
    () => turn?.question ?? (current ? questionFor(seed, today, current, data) : null),
    // Rebuild only for a new guest; the level must not change mid-turn.
    [turn, current?.index, seed, today],
  );

  const up = data.player.upgrades ?? {};
  const jarState = !up.hintJar ? 'locked' : day?.hintUsed || helps.jar ? 'used' : 'ready';
  const retryState = !up.tryAgain ? 'locked' : day?.retryUsed || helps.retried ? 'used' : 'ready';
  const title = `${nameOf(data.members, uid)}’s Café`;
  const tips = seats.filter((s) => s.served).length;
  const position = current ? seats.findIndex((s) => s.index === current.index) + 1 : seats.length;

  async function serve(picked: string, ok: boolean) {
    if (!current || !question) return;
    const t: Turn = { seat: current, question, bestFriendTest, picked, ok };
    setTurn(t);
    setHelps((h) => ({ ...h, offer: undefined }));
    setError(undefined);
    try {
      setTurn({ ...t, result: await onServe(current, ok) });
    } catch {
      setTurn(null);
      setError('We couldn’t save that. Check your connection and try again.');
    }
  }

  function answer(picked: string, ok: boolean) {
    if (!ok && retryState === 'ready') setHelps((h) => ({ ...h, offer: picked }));
    else void serve(picked, ok);
  }

  function retry() {
    setHelps((h) => ({ ...h, offer: undefined, retried: true, ruledOut: [...h.ruledOut, h.offer!] }));
    onUseUpgrade('retryUsed').catch(() => {});
  }

  function openJar() {
    if (helps.jar) return;
    setHelps((h) => ({ ...h, jar: true }));
    onUseUpgrade('hintUsed').catch(() => {});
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
        {!decorating && (
          <>
            <button
              type="button"
              className="icon-btn"
              onClick={onOpenMailbox}
              aria-label={unread ? `Mailbox, ${unread} new ${unread === 1 ? 'letter' : 'letters'}` : 'Mailbox'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <path d="m4 7.5 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
              </svg>
              {unread > 0 && <span className="icon-badge">{unread}</span>}
            </button>
            <button type="button" className="icon-btn" onClick={onOpenGuestBook} aria-label="Guest book">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="3.5" width="14" height="17" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <path d="M9 9h6M9 13h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
          </>
        )}
        <CoinPill coins={data.player.coins} />
      </div>
    </header>
  );

  const links = (
    <div className="row cafe-links">
      <button type="button" className="link-btn" onClick={() => setDecorating(true)} disabled={!!turn && !turn.result}>
        Decorate
      </button>
      <button type="button" className="link-btn" onClick={() => setSheet(true)}>
        Café upgrades
      </button>
      <GuideLink to="cafe" />
    </div>
  );

  const upgrades = sheet && (
    <UpgradesSheet coins={data.player.coins} owned={up} onBuy={onBuy} onClose={() => setSheet(false)} />
  );

  if (decorating) {
    return (
      <div className="stack cafe">
        {header}
        <Decorate player={data.player} onPlace={onPlace} onDone={() => setDecorating(false)} />
      </div>
    );
  }

  if (seats.length === 0 || !current || !question) {
    return (
      <div className="stack cafe">
        {header}
        <CafeScene player={data.player} tips={tips} />
        {seats.length === 0 ? (
          <>
            <div className="order-bubble">
              <p className="order-text">Your café is quiet today. Study new recipes to get guests tomorrow.</p>
            </div>
            <button type="button" className="btn btn-primary btn-block" onClick={onGoToday}>
              Go to Today
            </button>
          </>
        ) : (
          <DaySummary seats={seats} data={data} />
        )}
        {links}
        {upgrades}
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
  const example = !turn && !bestFriendTest ? exampleHint(current.word, question.format) : null;

  return (
    <div className="stack cafe">
      {header}
      <CafeScene player={data.player} guest={current.guest} tips={tips} mood={served ? (turn.ok ? 'happy' : 'sad') : 'idle'} />
      <OrderBubble title={guestTitle(current.guest)} from={from} question={question} bestFriendTest={bestFriendTest}>
        {served ? (
          turn.ok ? (
            '“Thank you! That’s just right.”'
          ) : (
            <>
              “That’s okay! It was <b>{question.word}</b>. I’ll come back for it.”
            </>
          )
        ) : undefined}
      </OrderBubble>

      {!turn && (helps.example || helps.jar || example) && (
        <div className="hint-box">
          {helps.example && example && <p className="hint-text">{example}</p>}
          {helps.jar && <p className="hint-text">{jarHint(question)}</p>}
          {example && !helps.example && (
            <button type="button" className="link-btn" onClick={() => setHelps((h) => ({ ...h, example: true }))}>
              Show an example sentence
            </button>
          )}
        </div>
      )}

      <Answer
        key={`${current.index}-${helps.ruledOut.length}`}
        question={question}
        ruledOut={helps.ruledOut}
        reveal={turn ? { answer: question.answer, picked: turn.picked } : undefined}
        disabled={!!turn || !!helps.offer}
        onAnswer={answer}
      />

      {helps.offer && (
        <div className="notice retry-offer stack-sm" role="alert">
          <p>Not quite! Want to use your Try again?</p>
          <div className="row">
            <button type="button" className="btn btn-primary grow" onClick={retry}>
              Try again
            </button>
            <button type="button" className="btn grow" onClick={() => void serve(helps.offer!, false)}>
              Show the answer
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {served ? (
        <ServeFeedback
          turn={{ ...turn, result: served }}
          guestName={current.guest.name}
          word={current.word}
          srcLabel={
            current.word.src
              ? `${nameOf(data.members, current.word.by)} found it in ${current.word.src}`
              : `From ${nameOf(data.members, current.word.by)}`
          }
          isLast={seats.every((s) => s.index === current.index || s.served !== undefined)}
          onNext={() => {
            setTurn(null);
            setHelps(NO_HELP);
          }}
        />
      ) : (
        <>
          <CafeHelpers jar={jarState} retry={retryState} disabled={!!turn} onJar={openJar} onOpenUpgrades={() => setSheet(true)} />
          <p className="cafe-note">
            Right answer: +{COINS.rightAnswer} tip. Serve all {seats.length}: +{COINS.allGuestsServedBonus} bonus.
          </p>
        </>
      )}
      {links}
      {upgrades}
    </div>
  );
}
