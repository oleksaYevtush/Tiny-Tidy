import { rotateShape } from './rotation.ts';
import type {
  GameItem,
  GridPosition,
  LevelConfig,
  PlacedItem,
  PlacementValidationResult,
  Rotation,
} from './types.ts';

/**
 * Computes the absolute board coordinates occupied by an item
 * at the given top-left anchor position and clockwise rotation.
 */
export const getOccupiedCells = (
  item: GameItem,
  position: GridPosition,
  rotation: Rotation
): readonly GridPosition[] => {
  const rotated = rotateShape(item.baseCells, rotation);
  return rotated.map((cell) => ({
    x: position.x + cell.x,
    y: position.y + cell.y,
  }));
};

/**
 * Checks whether all given grid cells lie inside a board of size cols x rows.
 */
export const isWithinBounds = (
  cells: readonly GridPosition[],
  cols: number,
  rows: number
): boolean => {
  for (const cell of cells) {
    if (cell.x < 0 || cell.x >= cols || cell.y < 0 || cell.y >= rows) {
      return false;
    }
  }
  return true;
};

const toCellKey = (x: number, y: number): string => `${x},${y}`;

/**
 * Returns any cells from `candidateCells` that overlap with currently placed items,
 * excluding `excludeItemId` so an already-placed item can be moved or rotated cleanly.
 */
export const findConflictingCells = (
  candidateCells: readonly GridPosition[],
  placedItems: readonly PlacedItem[],
  itemsById: Readonly<Record<string, GameItem>>,
  excludeItemId?: string
): readonly GridPosition[] => {
  const occupiedKeys = new Set<string>();

  for (const placed of placedItems) {
    if (excludeItemId !== undefined && placed.itemId === excludeItemId) {
      continue;
    }
    const item = itemsById[placed.itemId];
    if (!item) {
      continue;
    }
    const cells = getOccupiedCells(item, placed.position, placed.rotation);
    for (const cell of cells) {
      occupiedKeys.add(toCellKey(cell.x, cell.y));
    }
  }

  return candidateCells.filter((cell) =>
    occupiedKeys.has(toCellKey(cell.x, cell.y))
  );
};

/**
 * Validates whether an item can be placed at `position` with `rotation`
 * on the given level board without going out of bounds or overlapping other items.
 */
export const validatePlacement = (
  level: LevelConfig,
  itemId: string,
  position: GridPosition,
  rotation: Rotation,
  placedItems: readonly PlacedItem[]
): PlacementValidationResult => {
  const itemsById: Record<string, GameItem> = {};
  let targetItem: GameItem | undefined;

  for (const item of level.items) {
    itemsById[item.id] = item;
    if (item.id === itemId) {
      targetItem = item;
    }
  }

  if (!targetItem) {
    return {
      valid: false,
      reason: 'unknown-item',
      occupiedCells: [],
      conflictingCells: [],
    };
  }

  const occupiedCells = getOccupiedCells(targetItem, position, rotation);
  const outOfBoundsCells = occupiedCells.filter(
    (cell) =>
      cell.x < 0 ||
      cell.x >= level.cols ||
      cell.y < 0 ||
      cell.y >= level.rows
  );

  if (outOfBoundsCells.length > 0) {
    return {
      valid: false,
      reason: 'out-of-bounds',
      occupiedCells,
      conflictingCells: outOfBoundsCells,
    };
  }

  const conflictingCells = findConflictingCells(
    occupiedCells,
    placedItems,
    itemsById,
    itemId
  );

  if (conflictingCells.length > 0) {
    return {
      valid: false,
      reason: 'collision',
      occupiedCells,
      conflictingCells,
    };
  }

  return {
    valid: true,
    reason: 'valid',
    occupiedCells,
    conflictingCells: [],
  };
};
