// Today · tap to nudge: each member's ring (2/2 green, 1/2 gold, 0/2 grey) and streak.
import { Character } from '../../art/Character';
import { playerCharacterProps } from '../../art/look';
import type { NudgeState, Ring } from '../../game/street';
import type { Player } from '../../lib/types';

export interface RowMember {
  uid: string;
  name: string;
  player: Player;
  posted: number;
  ring: Ring;
  streak: number;
  nudge: NudgeState;
}

interface Props {
  members: RowMember[];
  canInvite: boolean;
  onNudge: (uid: string) => void;
  onInvite: () => void;
}

export function TodayRow({ members, canInvite, onNudge, onInvite }: Props) {
  return (
    <section className="card street-today">
      <h2 className="street-today-title">Today · tap to nudge</h2>
      <div className="street-people">
        {members.map((m) => (
          <Person key={m.uid} m={m} onNudge={() => onNudge(m.uid)} />
        ))}
        {canInvite && (
          <button type="button" className="street-person" onClick={onInvite}>
            <span className="ring ring-invite" aria-hidden="true">
              +
            </span>
            <span className="street-person-name">Invite</span>
            <span className="street-person-sub muted">Share a code</span>
          </button>
        )}
      </div>
    </section>
  );
}

function Person({ m, onNudge }: { m: RowMember; onNudge: () => void }) {
  const face = (
    <>
      <span className={`ring ring-${m.ring}`} aria-hidden="true">
        <Character {...playerCharacterProps(m.player)} crop="head" size={58} />
      </span>
      <span className="street-person-name">
        {m.name} · {m.posted}/2
      </span>
      <span className={`street-person-sub${m.streak ? ' streak' : ' muted'}`}>
        {m.nudge === 'sent' ? 'Nudged!' : m.streak ? `${m.streak}-day streak` : 'No streak yet'}
      </span>
    </>
  );
  if (m.nudge !== 'can') {
    return (
      <div className="street-person" aria-label={`${m.name}: ${m.posted} of 2 words today`}>
        {face}
      </div>
    );
  }
  return (
    <button type="button" className="street-person" onClick={onNudge} aria-label={`Nudge ${m.name}: ${m.posted} of 2 words today`}>
      {face}
    </button>
  );
}
