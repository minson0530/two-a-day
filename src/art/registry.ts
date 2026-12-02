// Names of everything the art system can draw. The catalog may only use these
// (checked by src/content/catalog.test.ts).

export const ANIMALS = [
  'bear', 'cat', 'rabbit', 'owl', 'penguin', 'fox', 'dog', 'hedgehog', 'duck', 'panda',
  'giraffe', 'elephant', 'zebra', 'cheetah', 'lion',
  'raccoon', 'beaver', 'moose', 'goose', 'polar-bear',
  'magpie', 'jindo', 'squirrel', 'tiger', 'haetae',
  'poodle', 'pigeon', 'swan',
] as const;
export type Animal = (typeof ANIMALS)[number];

export const HAT_SHAPES = ['beret', 'beanie', 'chef', 'safari', 'gat', 'earmuffs', 'bow'] as const;
export const CLOTHES_SHAPES = ['apron', 'stripes', 'sweater', 'hanbok', 'smock'] as const;
export const EXTRA_SHAPES = ['glasses', 'scarf', 'beads', 'bowtie'] as const;

export const FURNITURE_SHAPES = [
  // base shapes, drawn in any theme palette
  'chair', 'stool', 'table', 'lamp', 'pot', 'shelf', 'frame', 'rug', 'cabinet',
  'clock', 'lights', 'curtain', 'cakestand', 'basket', 'mug', 'vase',
  // theme-only shapes
  'baobab', 'drum', 'mask',
  'cntower', 'fireplace', 'snowglobe',
  'pearlcabinet', 'lantern', 'screen',
  'eiffel', 'croissants', 'easel',
] as const;

export type HatShape = (typeof HAT_SHAPES)[number];
export type ClothesShape = (typeof CLOTHES_SHAPES)[number];
export type ExtraShape = (typeof EXTRA_SHAPES)[number];
export type FurnitureShape = (typeof FURNITURE_SHAPES)[number];

export const SLOTS = [
  'wall-left', 'wall-right', 'shelf', 'counter', 'floor-left', 'floor-right', 'window', 'ceiling',
] as const;
export type Slot = (typeof SLOTS)[number];

/** Four colors: a = main, b = second, c = accent, d = light. */
export interface Palette {
  a: string;
  b: string;
  c: string;
  d: string;
}
