import type { GameItem } from './types.ts';

/**
 * Level 1 ("Weekend Getaway") items with exact normalized grid coordinates
 * matching the 5x4 suitcase (20 cells total).
 */
export const LEVEL_1_ITEMS: readonly GameItem[] = [
  {
    id: 'hoodie',
    name: 'Hoodie',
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
    name: 'Book',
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
    name: 'Charger',
    spriteId: 'charger',
    colorToken: 'cream',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
  {
    id: 'socks',
    name: 'Socks',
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
    name: 'Toiletry Pouch',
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
    name: 'Phone',
    spriteId: 'phone',
    colorToken: 'midnight',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
];

/**
 * Level 2 ("Cozy Cabin Trip") items for a 5x5 suitcase (25 cells total).
 */
export const LEVEL_2_ITEMS: readonly GameItem[] = [
  {
    id: 'hoodie',
    name: 'Hoodie',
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
    name: 'Book',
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
    name: 'Slippers',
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
    name: 'Camera',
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
    name: 'Tea & Mug',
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
    name: 'Snacks',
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
    name: 'Passport',
    spriteId: 'passport',
    colorToken: 'midnight',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
];

/**
 * Level 3 ("Sunny City Break") items for a 6x4 suitcase (24 cells total).
 */
export const LEVEL_3_ITEMS: readonly GameItem[] = [
  {
    id: 'sunglasses',
    name: 'Sunglasses',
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
    name: 'Hoodie',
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
    name: 'Phone',
    spriteId: 'phone',
    colorToken: 'midnight',
    baseCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
  },
  {
    id: 'camera',
    name: 'Camera',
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
    name: 'Toiletry Pouch',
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
    name: 'Book',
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
    name: 'Charger',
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
