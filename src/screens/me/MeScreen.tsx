// Me: your barista, who you play as, and the wardrobe.
import { useMemo, useState } from 'react';
import { Character } from '../../art/Character';
import { playerCharacterProps } from '../../art/look';
import { catalog, getGuest } from '../../content/catalog';
import { COINS } from '../../game/config';
import {
  isStarterAnimal,
  ownedItems,
  playOptions,
  STARTER_OUTFIT,
  switchPlayAs,
  unlockedGuestIds,
  wear,
  type StarterAnimal,
} from '../../game/wardrobe';
import type { CircleData } from '../../hooks/useCircleData';
import type { CharacterChange } from '../../lib/db';
import { CoinPill } from '../../components/ui';
import { StarterPick } from './StarterPick';
import { PlayAsRow } from './PlayAsRow';
import { Wardrobe, type Slot } from './Wardrobe';

export interface MeScreenProps {
  name: string;
  data: CircleData;
  onSave: (change: CharacterChange) => Promise<void>;
}

export function MeScreen({ name, data, onSave }: MeScreenProps) {
  const { player } = data;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [previewColor, setPreviewColor] = useState<string | null>(null);

  const unlocked = useMemo(() => unlockedGuestIds(player, data.guests), [player, data.guests]);
  const owned = useMemo(() => ownedItems(player, unlocked, catalog.guests, data.guests), [player, unlocked, data.guests]);
  const options = useMemo(() => playOptions(catalog.guests, unlocked, data.guests), [unlocked, data.guests]);

  if (!isStarterAnimal(player.animal)) {
    return <StarterPick onPick={(animal: StarterAnimal) => onSave({ animal, playAs: null, look: STARTER_OUTFIT })} />;
  }
  const starter = player.animal;
  const look = player.look ?? STARTER_OUTFIT;
  const playing = player.playAs ? getGuest(player.playAs) : undefined;

  async function save(change: CharacterChange) {
    setBusy(true);
    setError(undefined);
    try {
      await onSave(change);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t save that. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function pickPlayAs(guestId: string | null) {
    if (guestId === (player.playAs ?? null)) return;
    const g = guestId ? getGuest(guestId) : undefined;
    void save(switchPlayAs(player, g ?? null));
  }

  function onWear(slot: Slot, itemId: string | null) {
    const next = wear(look, slot, itemId, owned);
    if (next) void save({ look: next });
  }

  return (
    <div className="stack me">
      <header className="me-head">
        <div className="grow">
          <p className="sub">Dress up your barista</p>
          <h1 className="h1">Me</h1>
        </div>
        <CoinPill coins={player.coins} />
      </header>

      <section className="me-hero">
        <div className="me-hero-art">
          <Character
            {...playerCharacterProps({ ...player, look: { ...look, ...(previewColor ? { color: previewColor } : {}) } })}
            size={170}
            title={`${name}’s barista`}
          />
        </div>
        <div className="me-hero-text">
          <p className="me-name">{name}</p>
          <p className="muted">Playing as {playing ? playing.name : `your ${starter}`}</p>
          <span className="tag tag-mint me-count">
            {unlocked.size} of {catalog.guests.length} unlocked
          </span>
        </div>
      </section>

      <div className="row section-row">
        <h2 className="h2">Play as</h2>
        <span className="spacer" />
        <span className="muted small">Reach 100% to play</span>
      </div>
      <PlayAsRow starter={starter} playAs={player.playAs} options={options} disabled={busy} onPick={pickPlayAs} />

      <Wardrobe
        look={look}
        owned={owned}
        coins={player.coins}
        disabled={busy}
        onWear={onWear}
        onPreviewColor={setPreviewColor}
        onBuyColor={(color) =>
          void save({ look: { ...look, color }, cost: COINS.outfitColorChange }).then(() => setPreviewColor(null))
        }
      />

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
