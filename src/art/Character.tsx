// <Character>: an animal barista or guest, composed from SVG parts in one
// 200×220 coordinate space. Guests and players use the same component.
import type { Animal, ClothesShape, ExtraShape, HatShape, Palette } from './registry';
import { Body, Ears, Face, Head } from './animals';
import { Clothes, DEFAULT_PART_PALETTE, Extra, Hat } from './outfits';

export interface Part<S extends string> {
  shape: S;
  palette?: Partial<Palette>;
}

export interface CharacterProps {
  animal: Animal;
  hat?: Part<HatShape> | null;
  clothes?: Part<ClothesShape> | null;
  extra?: Part<ExtraShape> | null;
  /** Main clothes color (the "Apron" color row on the Me screen). */
  clothesColor?: string;
  /** Rendered width in px; height follows the 200×220 shape (or square for "head"). */
  size?: number;
  /** "full" = whole character; "head" = a square portrait for avatars. */
  crop?: 'full' | 'head';
  /** Greyed out, for locked characters. */
  locked?: boolean;
  /** Accessible name. Omit for decorative use. */
  title?: string;
}

const pal = (p?: Partial<Palette>): Palette => ({ ...DEFAULT_PART_PALETTE, ...p });

export function Character({
  animal,
  hat,
  clothes,
  extra,
  clothesColor,
  size = 120,
  crop = 'full',
  locked = false,
  title,
}: CharacterProps) {
  const head = crop === 'head';
  const viewBox = head ? '22 4 156 156' : '0 0 200 220';
  const height = head ? size : (size * 220) / 200;

  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={height}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      style={locked ? { filter: 'grayscale(1)', opacity: 0.55 } : undefined}
    >
      {title && <title>{title}</title>}
      <Body animal={animal} />
      {clothes && <Clothes shape={clothes.shape} p={pal(clothes.palette)} color={clothesColor} />}
      <Ears animal={animal} />
      <Head animal={animal} />
      <Face animal={animal} />
      {extra && <Extra shape={extra.shape} p={pal(extra.palette)} />}
      {hat && <Hat shape={hat.shape} p={pal(hat.palette)} />}
    </svg>
  );
}
