// Turn catalog items (by id) into <Character> parts.
import { catalog, getItem, itemPalette } from '../content/catalog';
import type { Guest, Item } from '../content/schema';
import type { CharacterProps, Part } from './Character';
import { shownAnimal, STARTER_OUTFIT } from '../game/wardrobe';
import { ANIMALS, type Animal, type ClothesShape, type ExtraShape, type HatShape } from './registry';

export interface Look {
  hat?: string;
  clothes?: string;
  extra?: string;
  /** Main clothes color. */
  color?: string;
}

function part<S extends string>(id: string | undefined, kind: Item['kind']): Part<S> | null {
  const item = id ? getItem(id) : undefined;
  if (!item || item.kind !== kind) return null;
  return { shape: item.art.shape as S, palette: itemPalette(item) };
}

export function characterProps(animal: Animal, look: Look): CharacterProps {
  return {
    animal,
    hat: part<HatShape>(look.hat, 'hat'),
    clothes: part<ClothesShape>(look.clothes, 'clothes'),
    extra: part<ExtraShape>(look.extra, 'extra'),
    clothesColor: look.color,
  };
}

export function guestCharacterProps(guest: Guest): CharacterProps {
  return characterProps(guest.animal, guest.outfit);
}

/** The barista look before the player picks one on the Me screen (step 7). */
export const STARTER_LOOK: Look = STARTER_OUTFIT;

/** <Character> props for a player doc (animal or play-as guest, + look), with starter defaults. */
export function playerCharacterProps(player: { animal?: string; playAs?: string; look?: Look }): CharacterProps {
  const shown = shownAnimal(player, catalog.guests);
  const animal = (ANIMALS as readonly string[]).includes(shown) ? (shown as Animal) : 'bear';
  return characterProps(animal, player.look ?? STARTER_LOOK);
}
