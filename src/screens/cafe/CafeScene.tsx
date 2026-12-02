// The café counter: awning, chalkboard, shelf, tip jar, placed furniture,
// the barista and today's guest. In decorate mode every slot is a button.
import { Character } from '../../art/Character';
import { Furniture } from '../../art/Furniture';
import { guestCharacterProps, playerCharacterProps } from '../../art/look';
import { SLOTS, type FurnitureShape, type Slot } from '../../art/registry';
import { getItem, itemPalette } from '../../content/catalog';
import type { Guest } from '../../content/schema';
import type { Player } from '../../lib/types';

export const SLOT_LABEL: Record<Slot, string> = {
  'wall-left': 'Left wall',
  'wall-right': 'Right wall',
  shelf: 'Shelf',
  counter: 'Counter',
  'floor-left': 'Floor, left',
  'floor-right': 'Floor, right',
  window: 'Window',
  ceiling: 'Ceiling',
};

const SLOT_SIZE: Record<Slot, number> = {
  'wall-left': 64,
  'wall-right': 54,
  shelf: 40,
  counter: 44,
  'floor-left': 56,
  'floor-right': 56,
  window: 54,
  ceiling: 48,
};

interface Props {
  player: Player;
  guest?: Guest;
  /** "happy" bounces the guest after a right answer. */
  mood?: 'idle' | 'happy' | 'sad';
  /** Coins in the tip jar (0–5 shown). */
  tips?: number;
  /** Decorate mode: slots become buttons. */
  onSlot?: (slot: Slot) => void;
}

export function CafeScene({ player, guest, mood = 'idle', tips = 0, onSlot }: Props) {
  const cafe = player.cafe ?? {};
  const placed = (slot: Slot) => {
    const item = cafe[slot] ? getItem(cafe[slot]) : undefined;
    return item?.kind === 'furniture' ? item : undefined;
  };
  const piece = (slot: Slot) => {
    const item = placed(slot);
    if (onSlot) {
      return (
        <button
          key={slot}
          type="button"
          className={`scene-slot slot-${slot} slot-btn${item ? ' filled' : ''}`}
          aria-label={`${SLOT_LABEL[slot]}: ${item ? item.name : 'empty'}. Change.`}
          onClick={() => onSlot(slot)}
        >
          {item ? (
            <Furniture shape={item.art.shape as FurnitureShape} palette={itemPalette(item)} size={SLOT_SIZE[slot]} />
          ) : (
            <span className="slot-plus" aria-hidden="true">+</span>
          )}
        </button>
      );
    }
    if (!item) return null;
    return (
      <div key={slot} className={`scene-slot slot-${slot}`} aria-hidden="true">
        <Furniture shape={item.art.shape as FurnitureShape} palette={itemPalette(item)} size={SLOT_SIZE[slot]} />
      </div>
    );
  };
  const behind: Slot[] = ['wall-left', 'wall-right', 'window', 'ceiling', 'shelf'];
  const front: Slot[] = SLOTS.filter((s) => !behind.includes(s));

  return (
    <div className={`cafe-scene${onSlot ? ' decorating' : ''}`} aria-hidden={onSlot ? undefined : true}>
      <div className="cafe-awning" />
      {!placed('wall-left') && (
        <div className="cafe-board">
          <span>Today</span>
          <i />
          <i className="short" />
        </div>
      )}
      <div className="cafe-shelf">
        {!placed('shelf') && (
          <>
            <span className="shelf-jar pink" />
            <span className="shelf-jar sky" />
            <span className="shelf-jar gold" />
          </>
        )}
      </div>
      {behind.map(piece)}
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
      {front.map(piece)}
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
