// One shop card: rarity, art, name, theme, who it brings, and the price or state.
import { ItemArt } from '../../art/ItemArt';
import { getGuest, getTheme } from '../../content/catalog';
import type { Item } from '../../content/schema';
import type { CardState } from '../../game/shop';

export const RARITY_LABEL: Record<Item['rarity'], string> = {
  common: 'Common',
  rare: 'Rare',
  unique: 'One of a kind',
};

interface Props {
  item: Item;
  state: CardState;
  /** The owner's name when taken. */
  takenBy?: string;
  selected: boolean;
  onSelect: () => void;
}

export function ShopCard({ item, state, takenBy, selected, onSelect }: Props) {
  const brings = item.brings ? getGuest(item.brings) : undefined;
  const taken = state.kind === 'taken';
  return (
    <button
      type="button"
      className={`shop-card rarity-${item.rarity}${selected ? ' on' : ''}${taken ? ' taken' : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className={`rarity-badge ${item.rarity}`}>{RARITY_LABEL[item.rarity]}</span>
      <span className="shop-art">
        <ItemArt item={item} size={64} />
      </span>
      <span className="shop-name">{item.name}</span>
      <span className="shop-theme">{getTheme(item.theme)?.name ?? ''}</span>
      {brings && !taken && <span className="shop-brings">Brings: {brings.animal.replace(/-/g, ' ')}</span>}
      {taken ? (
        <span className="tag shop-taken">Taken by {takenBy ?? 'a friend'}</span>
      ) : state.kind === 'owned' ? (
        <span className="tag tag-mint">Owned</span>
      ) : (
        <span className="shop-price">{item.price}</span>
      )}
    </button>
  );
}
