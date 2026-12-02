// One catalog item on its own: furniture, or a wearable without an animal, cropped to fit a card.
import { itemPalette } from '../content/catalog';
import type { Item } from '../content/schema';
import { Furniture } from './Furniture';
import { Clothes, Extra, Hat } from './outfits';
import type { ClothesShape, ExtraShape, FurnitureShape, HatShape } from './registry';

const VIEW: Record<string, string> = {
  hat: '30 0 140 66',
  clothes: '50 130 100 92',
  glasses: '60 74 80 36',
  scarf: '50 132 100 58',
  beads: '48 122 104 36',
  bowtie: '74 132 52 32',
};

export function ItemArt({ item, size = 64, color }: { item: Item; size?: number; color?: string }) {
  const p = itemPalette(item);
  if (item.kind === 'furniture') return <Furniture shape={item.art.shape as FurnitureShape} palette={p} size={size} />;
  const shape = item.art.shape;
  const view = VIEW[item.kind === 'extra' ? shape : item.kind] ?? '0 0 200 220';
  const [, , w, h] = view.split(' ').map(Number) as [number, number, number, number];
  return (
    <svg viewBox={view} width={size} height={(size * h) / w} aria-hidden="true" style={{ maxHeight: size }}>
      {item.kind === 'hat' && <Hat shape={shape as HatShape} p={p} />}
      {item.kind === 'clothes' && <Clothes shape={shape as ClothesShape} p={p} color={color} />}
      {item.kind === 'extra' && <Extra shape={shape as ExtraShape} p={p} />}
    </svg>
  );
}
