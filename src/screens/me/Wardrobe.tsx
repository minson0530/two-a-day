// Wardrobe: Hats, Clothes and Extras tabs, plus the outfit color row.
import { useState } from 'react';
import { ItemArt } from '../../art/ItemArt';
import { catalog, getItem } from '../../content/catalog';
import { COINS } from '../../game/config';
import { OUTFIT_COLORS, STARTER_OUTFIT, type Outfit } from '../../game/wardrobe';
import { Chips } from '../../components/ui';

export type Slot = 'hat' | 'clothes' | 'extra';

const TABS: { id: Slot; label: string }[] = [
  { id: 'hat', label: 'Hats' },
  { id: 'clothes', label: 'Clothes' },
  { id: 'extra', label: 'Extras' },
];

interface Props {
  look: Outfit;
  owned: ReadonlySet<string>;
  coins: number;
  disabled?: boolean;
  onWear: (slot: Slot, itemId: string | null) => void;
  /** Shows a color on the character before paying for it. */
  onPreviewColor: (color: string | null) => void;
  onBuyColor: (color: string) => void;
}

export function Wardrobe({ look, owned, coins, disabled, onWear, onPreviewColor, onBuyColor }: Props) {
  const [tab, setTab] = useState<Slot>('hat');
  const [pending, setPending] = useState<string | null>(null);
  const items = catalog.items.filter((i) => i.kind === tab);
  const current = (look.color ?? STARTER_OUTFIT.color).toLowerCase();
  const clothesName = look.clothes ? getItem(look.clothes)?.name : undefined;

  function pickColor(c: string) {
    if (c.toLowerCase() === current) {
      setPending(null);
      onPreviewColor(null);
      return;
    }
    setPending(c);
    onPreviewColor(c);
  }

  return (
    <section className="stack-sm" aria-label="Wardrobe">
      <Chips options={TABS} value={tab} onChange={setTab} label="Wardrobe" />
      <div className="wardrobe-row">
        <button
          type="button"
          className={`wear-card${!look[tab] ? ' on' : ''}`}
          aria-pressed={!look[tab]}
          disabled={disabled}
          onClick={() => onWear(tab, null)}
        >
          <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
            <circle cx="20" cy="20" r="15" fill="none" stroke="#C9B8A8" strokeWidth="4" />
            <path d="M10 30 30 10" stroke="#C9B8A8" strokeWidth="4" />
          </svg>
          <span className="wear-name">None</span>
        </button>
        {items.map((item) => {
          const has = owned.has(item.id);
          const on = look[tab] === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`wear-card${on ? ' on' : ''}${has ? '' : ' not-owned'}`}
              aria-pressed={on}
              aria-label={has ? item.name : `${item.name}, in shop`}
              disabled={disabled || !has}
              onClick={() => onWear(tab, item.id)}
            >
              <span className="wear-art">
                <ItemArt item={item} size={50} color={item.kind === 'clothes' ? look.color : undefined} />
              </span>
              <span className="wear-name">{item.name}</span>
              {!has && <span className="wear-shop">In shop</span>}
            </button>
          );
        })}
      </div>

      <div className="color-row" role="radiogroup" aria-label={`${clothesName ?? 'Outfit'} color`}>
        <span className="color-label">{clothesName ?? 'Color'}</span>
        {OUTFIT_COLORS.map((c) => {
          const on = (pending ?? current).toLowerCase() === c.toLowerCase();
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`Color ${c}`}
              className={`swatch-btn${on ? ' on' : ''}`}
              style={{ background: c }}
              disabled={disabled}
              onClick={() => pickColor(c)}
            />
          );
        })}
      </div>
      {pending && (
        <div className="notice row color-confirm">
          <span className="grow">
            {coins >= COINS.outfitColorChange
              ? `A new color costs ${COINS.outfitColorChange} coins.`
              : `A new color costs ${COINS.outfitColorChange} coins. You have ${coins}.`}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => {
              setPending(null);
              onPreviewColor(null);
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary btn-small"
            disabled={disabled || coins < COINS.outfitColorChange}
            onClick={() => {
              onBuyColor(pending);
              setPending(null);
            }}
          >
            Use it
          </button>
        </div>
      )}
    </section>
  );
}
