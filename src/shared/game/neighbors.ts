import { getOccupiedCells } from './collision.ts';
import { findItemById } from './pieces.ts';
import type { LevelConfig, PlacedItem } from './types.ts';

export type TouchingNeighborPair = {
  readonly pairKey: string;
  readonly itemIdA: string;
  readonly itemIdB: string;
  readonly midpointX: number;
  readonly midpointY: number;
};

/**
 * Finds all distinct pairs of placed cats that share at least one orthogonal cell edge
 * and returns the midpoint of their shared boundary in grid coordinates (cols x rows).
 */
export const findTouchingNeighborPairs = (
  level: Pick<LevelConfig, 'cols' | 'rows' | 'items'>,
  placedItems: readonly PlacedItem[]
): readonly TouchingNeighborPair[] => {
  const cellOwner = new Map<string, string>();
  for (const placed of placedItems) {
    const item = findItemById(level.items, placed.itemId);
    if (!item) continue;
    const cells = getOccupiedCells(item, placed.position, placed.rotation);
    for (const cell of cells) {
      cellOwner.set(`${cell.x},${cell.y}`, placed.itemId);
    }
  }

  const pairEdges = new Map<
    string,
    {
      readonly itemIdA: string;
      readonly itemIdB: string;
      sumX: number;
      sumY: number;
      count: number;
    }
  >();

  for (const placed of placedItems) {
    const item = findItemById(level.items, placed.itemId);
    if (!item) continue;
    const cells = getOccupiedCells(item, placed.position, placed.rotation);
    for (const cell of cells) {
      const neighbors = [
        { nx: cell.x + 1, ny: cell.y, mx: cell.x + 1, my: cell.y + 0.5 },
        { nx: cell.x, ny: cell.y + 1, mx: cell.x + 0.5, my: cell.y + 1 },
      ];
      for (const { nx, ny, mx, my } of neighbors) {
        const otherId = cellOwner.get(`${nx},${ny}`);
        if (!otherId || otherId === placed.itemId) continue;
        const [itemIdA, itemIdB] =
          placed.itemId < otherId
            ? [placed.itemId, otherId]
            : [otherId, placed.itemId];
        const pairKey = `${itemIdA}::${itemIdB}`;
        const existing = pairEdges.get(pairKey);
        if (existing) {
          existing.sumX += mx;
          existing.sumY += my;
          existing.count += 1;
        } else {
          pairEdges.set(pairKey, {
            itemIdA,
            itemIdB,
            sumX: mx,
            sumY: my,
            count: 1,
          });
        }
      }
    }
  }

  return Array.from(pairEdges.entries()).map(([pairKey, acc]) => ({
    pairKey,
    itemIdA: acc.itemIdA,
    itemIdB: acc.itemIdB,
    midpointX: acc.sumX / acc.count,
    midpointY: acc.sumY / acc.count,
  }));
};
