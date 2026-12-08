import { getOccupiedCells } from './collision.ts';
import { findItemById } from './pieces.ts';
import type {
  LevelConfig,
  LevelSolutionEntry,
  PlacedItem,
  SpriteId,
} from './types.ts';

const CAT_SQUARE_EMOJI: Record<SpriteId, string> = {
  hoodie: '🟧',
  book: '🟫',
  charger: '🟦',
  socks: '🟨',
  'toiletry-pouch': '🟩',
  phone: '🟪',
  camera: '🟥',
  slippers: '⬜',
  passport: '🟦',
  sunglasses: '🟨',
  snacks: '🟩',
  'tea-tin': '🟫',
};

const EMPTY_CELL_EMOJI = '⬛';

export type ShareGridSolution = {
  readonly level: Pick<LevelConfig, 'cols' | 'rows' | 'items' | 'solution'>;
  readonly placedItems?: readonly PlacedItem[];
};

export const solutionEntriesToPlacedItems = (
  solution: readonly LevelSolutionEntry[]
): readonly PlacedItem[] =>
  solution.map((entry) => ({
    itemId: entry.itemId,
    position: { x: entry.x, y: entry.y },
    rotation: entry.rotation,
  }));

export const getCatEmojiForSprite = (spriteId: SpriteId): string =>
  CAT_SQUARE_EMOJI[spriteId];

/**
 * Pure function that converts a solved (or partially solved) crate into a
 * multi-line colored-square emoji grid representing each cat on the board.
 */
export const buildShareGrid = (solution: ShareGridSolution): string => {
  const { level } = solution;
  const placements =
    solution.placedItems ?? solutionEntriesToPlacedItems(level.solution);

  const matrix: string[][] = [];
  for (let y = 0; y < level.rows; y += 1) {
    const row: string[] = [];
    for (let x = 0; x < level.cols; x += 1) {
      row.push(EMPTY_CELL_EMOJI);
    }
    matrix.push(row);
  }

  for (const placed of placements) {
    const item = findItemById(level.items, placed.itemId);
    if (!item) {
      continue;
    }
    const emoji = getCatEmojiForSprite(item.spriteId);
    const cells = getOccupiedCells(item, placed.position, placed.rotation);
    for (const cell of cells) {
      const targetRow = matrix[cell.y];
      if (targetRow && cell.x >= 0 && cell.x < level.cols) {
        targetRow[cell.x] = emoji;
      }
    }
  }

  return matrix.map((row) => row.join('')).join('\n');
};

export type BuildShareCommentOptions = {
  readonly challengeNumber: number;
  readonly levelNumber: number;
  readonly moves: number;
  readonly grid: string;
  readonly includeGrid: boolean;
  readonly useSpoilerMarkup: boolean;
  readonly flairBadge?: string | null;
};

/**
 * Formats a Reddit share comment in standard daily puzzle format:
 * "Tiny Tidy Daily #N · L3 · 12 moves" plus optional fallback streak badge and spoiler grid.
 */
export const buildShareCommentText = ({
  challengeNumber,
  levelNumber,
  moves,
  grid,
  includeGrid,
  useSpoilerMarkup,
  flairBadge,
}: BuildShareCommentOptions): string => {
  const baseHeader = `Tiny Tidy Daily #${challengeNumber} · L${levelNumber} · ${moves} moves`;
  const header =
    flairBadge && flairBadge.trim().length > 0
      ? `${baseHeader} · ${flairBadge.trim()}`
      : baseHeader;
  if (!includeGrid || grid.trim().length === 0) {
    return header;
  }

  if (!useSpoilerMarkup) {
    return `${header}\n\n${grid}`;
  }

  const spoilerLines = grid
    .split('\n')
    .filter((line) => line.length > 0)
    .map((line) => `>!${line}!<`)
    .join('\n');

  return `${header}\n\n${spoilerLines}`;
};
