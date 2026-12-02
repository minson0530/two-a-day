// The café counter: awning, chalkboard, shelf, tip jar, the barista and today's guest.
import { Character } from '../../art/Character';
import { guestCharacterProps, playerCharacterProps } from '../../art/look';
import type { Guest } from '../../content/schema';
import type { Player } from '../../lib/types';

interface Props {
  player: Player;
  guest?: Guest;
  /** "happy" bounces the guest after a right answer. */
  mood?: 'idle' | 'happy' | 'sad';
  /** Coins in the tip jar (0–5 shown). */
  tips?: number;
}

export function CafeScene({ player, guest, mood = 'idle', tips = 0 }: Props) {
  return (
    <div className="cafe-scene" aria-hidden="true">
      <div className="cafe-awning" />
      <div className="cafe-board">
        <span>Today</span>
        <i />
        <i className="short" />
      </div>
      <div className="cafe-shelf">
        <span className="shelf-jar pink" />
        <span className="shelf-jar sky" />
        <span className="shelf-jar gold" />
      </div>
      <div className="cafe-barista">
        <Character {...playerCharacterProps(player)} size={150} />
      </div>
      {guest && (
        <div key={guest.id} className={`cafe-guest ${mood}`}>
          <Character {...guestCharacterProps(guest)} size={150} />
        </div>
      )}
      <div className="cafe-counter">
        <TipJar coins={tips} />
      </div>
    </div>
  );
}

function TipJar({ coins }: { coins: number }) {
  const shown = Math.max(0, Math.min(5, coins));
  const spots = [
    [12, 30],
    [22, 26],
    [17, 20],
    [26, 33],
    [9, 22],
  ] as const;
  return (
    <svg className="tip-jar" viewBox="0 0 36 44" width="36" height="44">
      <rect x="4" y="2" width="28" height="7" rx="3" fill="#C98B55" />
      <rect x="3" y="8" width="30" height="34" rx="7" fill="#E6F4EE" />
      {spots.slice(0, shown).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.5" fill="#F6B93B" />
      ))}
    </svg>
  );
}
