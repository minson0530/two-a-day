// Wires the café to Firestore: builds and saves today's guest list once,
// then saves each serve. The screen itself only gets data and callbacks.
import { useEffect, useMemo, useState } from 'react';
import type { CircleData } from '../../hooks/useCircleData';
import { useCafeDay } from '../../hooks/useCafeDay';
import { buildGuestList } from '../../game/guests';
import { buyUpgrade, markDayUpgrade, markLetterRead, placeItem, saveServe, startCafeDay } from '../../lib/db';
import { friendlyError } from '../../lib/errors';
import type { Circle } from '../../lib/types';
import { Spinner } from '../../components/ui';
import { CafeScreen } from './CafeScreen';
import { GuestBook } from '../guests/GuestBook';
import { Mailbox } from '../letters/Mailbox';
import { LetterView } from '../letters/LetterView';
import { nameOf } from '../../hooks/useCircleData';
import { computeServe, poolFor, seatsOf, type Seat } from './context';

interface Props {
  circle: Circle;
  uid: string;
  today: string;
  data: CircleData;
  onGoToday: () => void;
  /** Open the recipe book searched for this word. */
  onOpenInBook: (word: string) => void;
}

export function CafeTab({ circle, uid, today, data, onGoToday, onOpenInBook }: Props) {
  const cid = circle.id;
  const dayState = useCafeDay(cid, uid, today);
  const [error, setError] = useState<string>();
  const [book, setBook] = useState(false);
  const [mail, setMail] = useState<{ letterId?: string } | null>(null);
  const ready = dayState.status === 'ready';
  const saved = ready ? dayState.day : null;

  // Built only while today has no saved list yet.
  const plan = useMemo(
    () =>
      ready && !saved
        ? buildGuestList({
            cid,
            uid,
            today,
            words: data.words,
            menu: data.menu,
            answers: data.answers,
            pool: poolFor(data.player),
            extraSeat: !!data.player.upgrades?.extraSeat,
          })
        : [],
    [ready, saved, cid, uid, today, data.words, data.menu, data.answers, data.player],
  );

  useEffect(() => {
    if (plan.length === 0) return;
    startCafeDay(cid, uid, today, plan).catch((err) =>
      setError(friendlyError(err, 'We couldn’t open your café. Please try again.')),
    );
  }, [plan, cid, uid, today]);

  if (mail) {
    const myName = nameOf(data.members, uid);
    const letter = mail.letterId ? data.letters.find((l) => l.letterId === mail.letterId) : undefined;
    if (letter) {
      return (
        <LetterView
          letter={letter}
          name={myName}
          today={today}
          data={data}
          onBack={() => setMail({})}
          onOpenInBook={onOpenInBook}
        />
      );
    }
    return (
      <Mailbox
        name={myName}
        today={today}
        data={data}
        onBack={() => setMail(null)}
        onOpen={(l) => {
          setMail({ letterId: l.letterId });
          if (!l.read) markLetterRead(cid, uid, l.letterId).catch(() => {});
        }}
      />
    );
  }

  if (book) {
    return <GuestBook cafeName={`${nameOf(data.members, uid)}’s Café`} today={today} data={data} onBack={() => setBook(false)} />;
  }

  if (dayState.status === 'error' || error) {
    return (
      <p className="error" role="alert">
        {dayState.status === 'error' ? dayState.error : error}
      </p>
    );
  }
  if (dayState.status === 'loading' || (!saved && plan.length > 0)) return <Spinner label="Opening your café…" />;

  async function onServe(seat: Seat, ok: boolean) {
    const result = computeServe(data, seatsOf(saved!, data.words), seat, ok, today);
    await saveServe(cid, uid, today, {
      index: seat.index,
      wid: seat.word.id,
      guestId: seat.guest.id,
      ok,
      answer: result.answer,
      affinity: result.affinity,
      stage: result.stage,
      visits: result.visits,
      unlocked: result.unlocked,
      coins: result.tip + result.bonus,
    });
    return result;
  }

  return (
    <CafeScreen
      uid={uid}
      seed={cid}
      today={today}
      data={data}
      day={saved}
      onServe={onServe}
      onUseUpgrade={(which) => markDayUpgrade(cid, uid, today, which)}
      onBuy={async (key) => {
        try {
          await buyUpgrade(cid, uid, key);
        } catch (err) {
          throw new Error(friendlyError(err, 'We couldn’t buy that. Please try again.'));
        }
      }}
      onPlace={async (slot, itemId) => {
        try {
          await placeItem(cid, uid, slot, itemId);
        } catch (err) {
          throw new Error(friendlyError(err, 'We couldn’t save that. Please try again.'));
        }
      }}
      onGoToday={onGoToday}
      onOpenGuestBook={() => setBook(true)}
      onOpenMailbox={() => setMail({})}
    />
  );
}
