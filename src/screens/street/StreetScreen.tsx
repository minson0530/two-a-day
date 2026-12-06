// Café street: everyone's cafés side by side, bricks and milestones, today's rings.
import { GuideLink } from '../guide/GuideLink';
import { useState } from 'react';
import { playerCharacterProps } from '../../art/look';
import { STREET_COLORS } from '../../art/Street';
import { inviteLots, MAX_MEMBERS, nudgeState, postedToday, ringOf, streetProgress } from '../../game/street';
import { shownStreak } from '../../game/today';
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { EMPTY_PLAYER, type Circle } from '../../lib/types';
import { InviteSheet } from './InviteSheet';
import { MilestoneCard } from './MilestoneCard';
import { StreetScene, type SceneLot } from './StreetScene';
import { TodayRow, type RowMember } from './TodayRow';
import { VisitCafe } from './VisitCafe';

export interface StreetScreenProps {
  circle: Circle;
  uid: string;
  today: string;
  data: CircleData;
  onNudge: (to: string) => Promise<void>;
  onOpenMyCafe: () => void;
}

export function StreetScreen({ circle, uid, today, data, onNudge, onOpenMyCafe }: StreetScreenProps) {
  const [visiting, setVisiting] = useState<string>();
  const [inviting, setInviting] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  const uids = circle.members;
  const playerOf = (u: string) => data.players[u] ?? EMPTY_PLAYER;
  const bricks = circle.bricks ?? 0;
  const progress = streetProgress(bricks);

  if (visiting) {
    return (
      <VisitCafe
        name={nameOf(data.members, visiting)}
        player={playerOf(visiting)}
        streak={shownStreak(playerOf(visiting), today)}
        onBack={() => setVisiting(undefined)}
      />
    );
  }

  const lots: SceneLot[] = [
    ...uids.map((u, i) => ({
      kind: 'cafe' as const,
      uid: u,
      name: nameOf(data.members, u),
      mine: u === uid,
      color: STREET_COLORS[i % STREET_COLORS.length]!,
      character: playerCharacterProps(playerOf(u)),
    })),
    ...Array.from({ length: inviteLots(uids.length) }, () => ({ kind: 'invite' as const })),
  ];

  const people: RowMember[] = uids.map((u) => {
    const posted = postedToday(data.words, u, today);
    return {
      uid: u,
      name: nameOf(data.members, u),
      player: playerOf(u),
      posted,
      ring: ringOf(posted),
      streak: shownStreak(playerOf(u), today),
      nudge: nudgeState(data.nudges, uid, u, today, posted),
    };
  });

  async function nudge(to: string) {
    setError(undefined);
    setMessage(undefined);
    try {
      await onNudge(to);
      setMessage(`You nudged ${nameOf(data.members, to)}. They’ll see it next time they open the app.`);
    } catch {
      setError('We couldn’t send that nudge. Please try again.');
    }
  }

  return (
    <div className="stack street">
      <header className="me-head">
        <div className="grow">
          <p className="sub street-sub">
            {circle.name} · {uids.length} {uids.length === 1 ? 'person' : 'people'}
          </p>
          <h1 className="h1">Café street</h1>
        </div>
        <span className="pill" aria-label={`${bricks} bricks`}>
          <BrickIcon />
          {bricks} {bricks === 1 ? 'brick' : 'bricks'}
        </span>
      </header>

      <StreetScene
        lots={lots}
        built={progress.built}
        onCafe={(u) => (u === uid ? onOpenMyCafe() : setVisiting(u))}
        onInvite={() => setInviting(true)}
      />

      <MilestoneCard bricks={bricks} progress={progress} />

      <TodayRow members={people} canInvite={uids.length < MAX_MEMBERS} onNudge={nudge} onInvite={() => setInviting(true)} />

      {message && (
        <p className="toast" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <p className="center">
        <GuideLink to="street" />
      </p>

      {inviting && <InviteSheet code={circle.code} onClose={() => setInviting(false)} />}
    </div>
  );
}

function BrickIcon() {
  return (
    <svg className="brick-icon" viewBox="0 0 28 20" aria-hidden="true">
      <rect x={1} y={10} width={12} height={8} rx={2} fill="#E8875E" />
      <rect x={15} y={10} width={12} height={8} rx={2} fill="#E8875E" />
      <rect x={8} y={1} width={12} height={8} rx={2} fill="#F2A27F" />
    </svg>
  );
}
