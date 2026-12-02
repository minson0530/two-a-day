// Turn catalog items (by id) into <Character> parts.
import { getItem, itemPalette } from '../content/catalog';
import type { Guest, Item } from '../content/schema';
import type { CharacterProps, Part } from './Character';
import type { Animal, ClothesShape, ExtraShape, HatShape } from './registry';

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
