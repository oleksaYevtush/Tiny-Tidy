import { LEVEL_1_ITEMS, LEVEL_2_ITEMS, LEVEL_3_ITEMS } from './pieces.ts';
import type { LevelConfig } from './types.ts';

export const LEVEL_1: LevelConfig = {
  id: 'weekend-getaway',
  number: 1,
  title: 'Attic Cat Nap',
  subtitle: 'Walnut Crate 5×4',
  cols: 5,
  rows: 4,
  items: LEVEL_1_ITEMS,
  solution: [
    { itemId: 'hoodie', x: 0, y: 0, rotation: 0 },
    { itemId: 'book', x: 2, y: 0, rotation: 0 },
    { itemId: 'charger', x: 0, y: 2, rotation: 0 },
    { itemId: 'toiletry-pouch', x: 2, y: 2, rotation: 0 },
    { itemId: 'socks', x: 3, y: 2, rotation: 0 },
    { itemId: 'phone', x: 0, y: 3, rotation: 0 },
  ],
};

export const LEVEL_2: LevelConfig = {
  id: 'cozy-cabin-trip',
  number: 2,
  title: 'Cozy Kitty Loft',
  subtitle: 'Oak Chest 5×5',
  cols: 5,
  rows: 5,
  items: LEVEL_2_ITEMS,
  solution: [
    { itemId: 'hoodie', x: 0, y: 0, rotation: 0 },
    { itemId: 'slippers', x: 2, y: 0, rotation: 0 },
    { itemId: 'camera', x: 3, y: 0, rotation: 180 },
    { itemId: 'book', x: 0, y: 2, rotation: 90 },
    { itemId: 'tea-tin', x: 3, y: 2, rotation: 0 },
    { itemId: 'snacks', x: 2, y: 3, rotation: 0 },
    { itemId: 'passport', x: 3, y: 4, rotation: 0 },
  ],
};

export const LEVEL_3: LevelConfig = {
  id: 'sunny-city-break',
  number: 3,
  title: 'Midnight Purr Den',
  subtitle: 'Collector Box 6×4',
  cols: 6,
  rows: 4,
  items: LEVEL_3_ITEMS,
  solution: [
    { itemId: 'sunglasses', x: 0, y: 0, rotation: 0 },
    { itemId: 'hoodie', x: 3, y: 0, rotation: 0 },
    { itemId: 'phone', x: 5, y: 0, rotation: 90 },
    { itemId: 'camera', x: 0, y: 1, rotation: 0 },
    { itemId: 'toiletry-pouch', x: 1, y: 2, rotation: 180 },
    { itemId: 'book', x: 3, y: 2, rotation: 0 },
    { itemId: 'charger', x: 0, y: 3, rotation: 0 },
  ],
};

export const ALL_LEVELS: readonly LevelConfig[] = [LEVEL_1, LEVEL_2, LEVEL_3];

export const getLevelById = (levelId: string): LevelConfig | undefined =>
  ALL_LEVELS.find((level) => level.id === levelId);
