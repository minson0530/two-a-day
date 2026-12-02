// "Play as": your own animal, unlocked guests, and met guests still to befriend.
import { Character } from '../../art/Character';
import { characterProps, guestCharacterProps } from '../../art/look';
import { getGuest } from '../../content/catalog';
import { STARTER_OUTFIT, type PlayOption } from '../../game/wardrobe';
import type { Animal } from '../../art/registry';

interface Props {
  starter: Animal;
  /** The guest being played as, or undefined for your own animal. */
  playAs?: string;
  options: PlayOption[];
  disabled?: boolean;
  onPick: (guestId: string | null) => void;
}

export function PlayAsRow({ starter, playAs, options, disabled, onPick }: Props) {
  return (
    <div className="play-row" role="radiogroup" aria-label="Play as">
      <button
        type="button"
        role="radio"
        aria-checked={!playAs}
        className={`play-option${!playAs ? ' on' : ''}`}
        disabled={disabled}
        onClick={() => onPick(null)}
      >
        <span className="play-face">
          <Character {...characterProps(starter, STARTER_OUTFIT)} crop="head" size={64} />
        </span>
        <span className="play-name">You</span>
        <span className="tag tag-coral">Can play</span>
      </button>
      {options.map((o) => {
        const g = getGuest(o.guestId);
        if (!g) return null;
        const can = o.status === 'can-play';
        const pct = Math.round(o.affinity);
        return (
          <button
            key={o.guestId}
            type="button"
            role="radio"
            aria-checked={playAs === o.guestId}
            aria-disabled={!can}
            aria-label={can ? `${g.name}, can play` : `${g.name}, ${o.status === 'test-ready' ? 'Best friend test ready' : `${pct}% friendship`}. Reach 100% to play.`}
            className={`play-option${playAs === o.guestId ? ' on' : ''}${can ? '' : ' locked'}`}
            disabled={disabled}
            onClick={() => can && onPick(o.guestId)}
          >
            <span className="play-face">
              <Character {...guestCharacterProps(g)} crop="head" size={64} locked={!can} />
            </span>
            <span className="play-name">{g.name}</span>
            {can ? (
              <span className="tag tag-coral">Can play</span>
            ) : o.status === 'test-ready' ? (
              <span className="tag tag-gold">Test ready</span>
            ) : (
              <span className="play-hearts">
                <span className="play-heart" aria-hidden="true">♥</span>
                <span className="play-bar">
                  <span style={{ width: `${pct}%` }} />
                </span>
                <span className="play-pct">{pct}%</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
