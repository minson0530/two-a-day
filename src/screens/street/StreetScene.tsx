// The street with its name signs and buttons laid over the art.
import type { CSSProperties } from 'react';
import { StreetArt, streetLayout, type Lot } from '../../art/Street';
import type { Decor } from '../../game/street';

export type SceneLot =
  | (Extract<Lot, { kind: 'cafe' }> & { uid: string; name: string; mine: boolean })
  | Extract<Lot, { kind: 'invite' }>;

interface Props {
  lots: SceneLot[];
  built: readonly Decor[];
  onCafe: (uid: string) => void;
  onInvite: () => void;
}

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

export function StreetScene({ lots, built, onCafe, onInvite }: Props) {
  const layout = streetLayout(lots.length);
  // Four lots fill the card; more lots make the street scroll sideways.
  const trackWidth = `${(Math.max(lots.length, 4) / 4) * 100}%`;
  return (
    <div className="street-scene">
      <div className="street-track" style={{ width: trackWidth }}>
        <StreetArt lots={lots} built={built} />
        {lots.map((lot, i) => {
          const at = layout[i]!;
          const box: CSSProperties = { left: pct(at.left), width: pct(at.width) };
          if (lot.kind === 'invite') {
            return (
              <button
                key={`invite-${i}`}
                type="button"
                className="street-invite"
                style={{ left: pct(at.left + at.width / 2), top: pct(at.inviteTop) }}
                onClick={onInvite}
              >
                Invite
              </button>
            );
          }
          return (
            <div key={lot.uid}>
              <span className="street-sign" style={{ ...box, top: pct(at.signTop) }}>
                <span style={{ color: lot.color.ink }}>{lot.name}’s Café</span>
              </span>
              <button
                type="button"
                className="street-cafe"
                style={{ ...box, top: pct(at.top), height: pct(at.height) }}
                onClick={() => onCafe(lot.uid)}
                aria-label={lot.mine ? 'Go to your café' : `Visit ${lot.name}’s café`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
