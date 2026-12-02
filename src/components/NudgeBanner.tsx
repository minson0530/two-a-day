// "Sis nudged you" banner: shown until you post both words or close it.
import { useState } from 'react';
import { joinNames, nudgesFor, postedToday } from '../game/street';
import type { CircleData } from '../hooks/useCircleData';
import { nameOf } from '../hooks/useCircleData';
import { clearNudges } from '../lib/db';

interface Props {
  cid: string;
  uid: string;
  today: string;
  data: CircleData;
  /** Go to Today to post words. */
  onPost: () => void;
}

export function NudgeBanner({ cid, uid, today, data, onPost }: Props) {
  const [closing, setClosing] = useState(false);
  const mine = nudgesFor(data.nudges, uid, today, postedToday(data.words, uid, today));
  if (mine.length === 0 || closing) return null;
  const who = joinNames(mine.map((n) => nameOf(data.members, n.from)));

  async function close() {
    setClosing(true);
    try {
      await clearNudges(cid, mine);
    } catch {
      setClosing(false); // the banner comes back; nothing else to do
    }
  }

  return (
    <div className="nudge-banner" role="status">
      <span className="nudge-wave" aria-hidden="true">
        👋
      </span>
      <p className="grow">
        <b>{who}</b> nudged you. Time for your two words!
      </p>
      <button type="button" className="btn btn-small btn-primary" onClick={onPost}>
        Add words
      </button>
      <button type="button" className="nudge-close" onClick={close} aria-label="Close">
        ×
      </button>
    </div>
  );
}
