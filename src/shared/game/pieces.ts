import type { GameItem } from './types.ts';

/**
 * Level 1 ("Weekend Getaway") items with exact normalized grid coordinates
 * matching the 5x4 suitcase (20 cells total).
 */
export const LEVEL_1_ITEMS: readonly GameItem[] = [
  {
    id: 'hoodie',
    name: 'Ginger Cat',
    spriteId: 'hoodie',
    colorToken: 'rose',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'book',
    name: 'Calico Loaf',
    spriteId: 'book',
    colorToken: 'lavender',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ],
  },
  {
    id: 'charger',
    name: 'Tuxedo Kitty',
    spriteId: 'charger',
    colorToken: 'cream',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
  {
    id: 'socks',
    name: 'Siamese Cat',
    spriteId: 'socks',
    colorToken: 'sage',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'toiletry-pouch',
    name: 'Potted Cat',
    spriteId: 'toiletry-pouch',
    colorToken: 'rose',
    baseCells: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'phone',
    name: 'Dreamy Kitty',
    spriteId: 'phone',
    colorToken: 'midnight',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
];

/**
 * Level 2 ("Cozy Kitty Loft") items for a 5x5 chest (25 cells total).
 */
export const LEVEL_2_ITEMS: readonly GameItem[] = [
  {
    id: 'hoodie',
    name: 'Ginger Cat',
    spriteId: 'hoodie',
    colorToken: 'rose',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'book',
    name: 'Calico Loaf',
    spriteId: 'book',
    colorToken: 'lavender',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ],
  },
  {
    id: 'slippers',
    name: 'Quilt Cat',
    spriteId: 'slippers',
    colorToken: 'rose',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
    ],
  },
  {
    id: 'camera',
    name: 'Marmalade Cat',
    spriteId: 'camera',
    colorToken: 'midnight',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ],
  },
  {
    id: 'tea-tin',
    name: 'Basket Cat',
    spriteId: 'tea-tin',
    colorToken: 'sage',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'snacks',
    name: 'Teacup Kitty',
    spriteId: 'snacks',
    colorToken: 'cream',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ],
  },
  {
    id: 'passport',
    name: 'Ash Kitty',
    spriteId: 'passport',
    colorToken: 'midnight',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
];

/**
 * Level 3 ("Midnight Purr Den") items for a 6x4 box (24 cells total).
 */
export const LEVEL_3_ITEMS: readonly GameItem[] = [
  {
    id: 'sunglasses',
    name: 'Stretch Tabby',
    spriteId: 'sunglasses',
    colorToken: 'sage',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 1 },
    ],
  },
  {
    id: 'hoodie',
    name: 'Ginger Cat',
    spriteId: 'hoodie',
    colorToken: 'rose',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'phone',
    name: 'Dreamy Kitty',
    spriteId: 'phone',
    colorToken: 'midnight',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
  {
    id: 'camera',
    name: 'Marmalade Cat',
    spriteId: 'camera',
    colorToken: 'cream',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ],
  },
  {
    id: 'toiletry-pouch',
    name: 'Potted Cat',
    spriteId: 'toiletry-pouch',
    colorToken: 'rose',
    baseCells: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ],
  },
  {
    id: 'book',
    name: 'Calico Loaf',
    spriteId: 'book',
    colorToken: 'lavender',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ],
  },
  {
    id: 'charger',
    name: 'Tuxedo Kitty',
    spriteId: 'charger',
    colorToken: 'cream',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
];

export const findItemById = (
  items: readonly GameItem[],
  itemId: string
): GameItem | undefined => items.find((item) => item.id === itemId);
