import type { GridPosition, Rotation, ShapeBounds } from './types.ts';

/**
 * Shifts shape coordinates so that the smallest X and Y become 0.
 * Keeping shapes normalized ensures rotation always anchors cleanly at (0, 0).
 */
export const normalizeShape = (
  cells: readonly GridPosition[]
): readonly GridPosition[] => {
  if (cells.length === 0) {
    return [];
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;

  for (const cell of cells) {
    if (cell.x < minX) minX = cell.x;
    if (cell.y < minY) minY = cell.y;
  }

  return cells.map((cell) => ({
    x: cell.x - minX,
    y: cell.y - minY,
  }));
};

/**
 * Rotates a shape 90 degrees clockwise in screen/grid coordinates (+x right, +y down),
 * then normalizes its origin back to (0, 0).
 */
export const rotateShapeOnce = (
  cells: readonly GridPosition[]
): readonly GridPosition[] => {
  const rotated = cells.map((cell) => ({
    x: -cell.y,
    y: cell.x,
  }));
  return normalizeShape(rotated);
};

/**
 * Rotates a base shape clockwise by 0, 90, 180, or 270 degrees and normalizes coordinates.
 */
export const rotateShape = (
  baseCells: readonly GridPosition[],
  rotation: Rotation
): readonly GridPosition[] => {
  const quarterTurns = (rotation / 90) % 4;
  let current = normalizeShape(baseCells);
  for (let i = 0; i < quarterTurns; i += 1) {
    current = rotateShapeOnce(current);
  }
  return current;
};

/**
 * Advances rotation by 90 degrees clockwise.
 */
export const nextRotation = (rotation: Rotation): Rotation => {
  switch (rotation) {
    case 0:
      return 90;
    case 90:
      return 180;
    case 180:
      return 270;
    case 270:
      return 0;
  }
};

/**
 * Calculates the bounding box width and height (in grid cells) of a normalized shape.
 */
export const getShapeBounds = (cells: readonly GridPosition[]): ShapeBounds => {
  if (cells.length === 0) {
    return { width: 0, height: 0 };
  }

  let maxX = 0;
  let maxY = 0;

  for (const cell of cells) {
    if (cell.x > maxX) maxX = cell.x;
    if (cell.y > maxY) maxY = cell.y;
  }

  return {
    width: maxX + 1,
    height: maxY + 1,
  };
};
