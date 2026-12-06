// Today's shop: 6 seeded items, filter chips, a detail card and the Buy button.
import { useMemo, useState } from 'react';
import { Character } from '../../art/Character';
import { guestCharacterProps } from '../../art/look';
import { catalog, getGuest, getTheme } from '../../content/catalog';
import type { Item } from '../../content/schema';
import { cardState, dailyShop, untilMidnight } from '../../game/shop';
import { completesSet, SET_BONUS } from '../../game/sets';
import { ownedItems, unlockedGuestIds } from '../../game/wardrobe';
import type { CircleData } from '../../hooks/useCircleData';
import { nameOf } from '../../hooks/useCircleData';
import { Chips, CoinPill } from '../../components/ui';
import { ShopCard } from './ShopCard';

type Filter = 'all' | 'furniture' | 'clothes';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'furniture', label: 'Furniture' },
  { id: 'clothes', label: 'Clothes' },
];

export interface ShopScreenProps {
  cid: string;
  uid: string;
  today: string;
  data: CircleData;
  uniqueOwners: Record<string, string>;
  /** Buy; resolves to true if furniture went straight into the café. */
  onBuy: (item: Item) => Promise<boolean>;
  /** For the countdown; the preview passes a fixed time. */
  now?: Date;
  onOpenSets: () => void;
  /** Show only this theme's items ("See items" on a set). */
  theme?: string;
  onClearTheme: () => void;
}

export function ShopScreen({ cid, uid, today, data, uniqueOwners, onBuy, now, onOpenSets, theme, onClearTheme }: ShopScreenProps) {
  const { player } = data;
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const [setDone, setSetDone] = useState<string>();

  const items = useMemo(() => dailyShop(catalog.items, cid, today, uid), [cid, today, uid]);
  const owned = useMemo(
    () => ownedItems(player, unlockedGuestIds(player, data.guests), catalog.guests, data.guests),
    [player, data.guests],
  );
  const shown = items.filter(
    (i) => (filter === 'all' || (filter === 'furniture') === (i.kind === 'furniture')) && (!theme || i.theme === theme),
  );
  const themeName = theme ? (getTheme(theme)?.name ?? theme) : undefined;
  const selected = items.find((i) => i.id === selectedId);
  const stateOf = (i: Item) => cardState(i, uid, owned, player.coins, uniqueOwners);

  async function buy(item: Item) {
    setBusy(true);
    setError(undefined);
    setMessage(undefined);
    setSetDone(undefined);
    const finishes = completesSet(catalog.themes, catalog.items, new Set(owned), item.id, player.claimedSets);
    try {
      const placed = await onBuy(item);
      if (finishes) setSetDone(`${finishes.name} set complete! Claim ${SET_BONUS} coins in Sets.`);
      setMessage(
        item.kind !== 'furniture'
          ? `You got the ${item.name}! Put it on in Me.`
          : placed
            ? `You got the ${item.name}! It’s in your café now.`
            : `You got the ${item.name}! Place it with Decorate in your café.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t buy that. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack shop">
      <header className="me-head">
        <div className="grow">
          <p className="sub">New items in {untilMidnight(now ?? new Date())}</p>
          <h1 className="h1">Today’s shop</h1>
        </div>
        <button type="button" className="btn btn-small btn-soft" onClick={onOpenSets}>
          Sets
        </button>
        <CoinPill coins={player.coins} />
      </header>

      <Chips options={FILTERS} value={filter} onChange={setFilter} label="Show" />

      {themeName && (
        <p className="shop-theme-filter">
          <span className="tag tag-gold">{themeName} items</span>
          <button type="button" className="link-btn" onClick={onClearTheme}>
            Show all themes
          </button>
        </p>
      )}

      {shown.length === 0 ? (
        <p className="empty">
          {themeName
            ? `No ${themeName} ${filter === 'all' ? 'items' : filter} in the shop today. Check back tomorrow!`
            : `No ${filter} in the shop today. Check back tomorrow!`}
        </p>
      ) : (
        <div className="shop-grid">
          {shown.map((item) => {
            const st = stateOf(item);
            return (
              <ShopCard
                key={item.id}
                item={item}
                state={st}
                takenBy={st.kind === 'taken' ? nameOf(data.members, st.by) : undefined}
                selected={item.id === selectedId}
                onSelect={() => {
                  setSelectedId(item.id);
                  setMessage(undefined);
                  setError(undefined);
                }}
              />
            );
          })}
        </div>
      )}

      {message && (
        <p className="toast" role="status">
          {message}
        </p>
      )}
      {setDone && (
        <button type="button" className="toast toast-btn" onClick={onOpenSets}>
          {setDone}
        </button>
      )}

      {selected ? (
        <ItemDetail item={selected} met={data.guests.some((g) => g.guestId === selected.brings)} />
      ) : (
        <p className="muted center">Tap an item to see more.</p>
      )}

      {selected && <BuyButton item={selected} state={stateOf(selected)} members={data.members} busy={busy} onBuy={buy} />}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {selected?.rarity === 'unique' && (
        <p className="muted center small">One of a kind: only one person in your circle can have it.</p>
      )}
    </div>
  );
}

function ItemDetail({ item, met }: { item: Item; met: boolean }) {
  const guest = item.brings ? getGuest(item.brings) : undefined;
  return (
    <section className="card shop-detail">
      {guest && (
        <span className="shop-detail-face">
          <Character {...guestCharacterProps(guest)} crop="head" size={64} />
        </span>
      )}
      <div className="grow">
        <p className="card-title">{item.name}</p>
        <p className="shop-detail-text">
          {guest ? (
            <>
              {item.kind === 'furniture' ? 'Put it in your café and ' : 'Wear it and '}
              <b>
                {guest.name} the {guest.animal.replace(/-/g, ' ')}
              </b>{' '}
              {item.kind === 'furniture' ? 'may visit.' : 'will love your outfit.'}
              {!met && ` ${guest.name} is new to your guest book.`}
            </>
          ) : item.kind === 'furniture' ? (
            'A cozy piece for your café.'
          ) : (
            'Something new for your barista to wear.'
          )}
        </p>
      </div>
    </section>
  );
}

function BuyButton({
  item,
  state,
  members,
  busy,
  onBuy,
}: {
  item: Item;
  state: ReturnType<typeof cardState>;
  members: CircleData['members'];
  busy: boolean;
  onBuy: (item: Item) => void;
}) {
  const label =
    state.kind === 'owned'
      ? 'You have this'
      : state.kind === 'taken'
        ? `Taken by ${nameOf(members, state.by)}`
        : state.kind === 'short'
          ? `You need ${state.need} more coins`
          : busy
            ? 'Buying…'
            : `Buy for ${item.price}`;
  return (
    <button
      type="button"
      className="btn btn-primary btn-block btn-big"
      disabled={busy || state.kind !== 'buyable'}
      onClick={() => onBuy(item)}
    >
      {label}
    </button>
  );
}
