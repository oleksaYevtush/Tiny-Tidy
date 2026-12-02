import { getOccupiedCells, validatePlacement } from './collision.ts';
import { findItemById } from './pieces.ts';
import { nextRotation } from './rotation.ts';
import type {
  GameItem,
  GameState,
  GridCell,
  GridPosition,
  LevelConfig,
  LevelSolutionEntry,
  PlacedItem,
  PlacementValidationResult,
  Rotation,
} from './types.ts';

const buildPendingRotations = (
  items: readonly GameItem[]
): Readonly<Record<string, Rotation>> => {
  const rotations: Record<string, Rotation> = {};
  for (const item of items) {
    rotations[item.id] = 0;
  }
  return rotations;
};

export const createInitialGameState = (level: LevelConfig): GameState => ({
  levelId: level.id,
  placedItems: [],
  selectedItemId: level.items[0]?.id ?? null,
  pendingRotations: buildPendingRotations(level.items),
  moves: 0,
  hintsUsed: 0,
  startedAtMs: null,
  completedAtMs: null,
  history: [],
});

/**
 * Builds a 2D matrix [row][col] describing which item occupies each cell.
 */
export const buildBoardGrid = (
  level: LevelConfig,
  placedItems: readonly PlacedItem[]
): readonly (readonly GridCell[])[] => {
  const grid: GridCell[][] = [];
  for (let y = 0; y < level.rows; y += 1) {
    const row: GridCell[] = [];
    for (let x = 0; x < level.cols; x += 1) {
      row.push({ x, y, occupiedBy: null });
    }
    grid.push(row);
  }

  for (const placed of placedItems) {
    const item = findItemById(level.items, placed.itemId);
    if (!item) {
      continue;
    }
    const cells = getOccupiedCells(item, placed.position, placed.rotation);
    for (const cell of cells) {
      const targetRow = grid[cell.y];
      if (targetRow && cell.x >= 0 && cell.x < level.cols) {
        targetRow[cell.x] = {
          x: cell.x,
          y: cell.y,
          occupiedBy: placed.itemId,
        };
      }
    }
  }

  return grid;
};

/**
 * Returns true only when every level item is placed cleanly inside bounds,
 * without overlaps, and all board cells are filled.
 */
export const isPuzzleComplete = (
  level: LevelConfig,
  placedItems: readonly PlacedItem[]
): boolean => {
  if (placedItems.length !== level.items.length) {
    return false;
  }

  const placedIds = new Set<string>();
  const occupiedKeys = new Set<string>();

  for (const placed of placedItems) {
    if (placedIds.has(placed.itemId)) {
      return false;
    }
    placedIds.add(placed.itemId);

    const validation = validatePlacement(
      level,
      placed.itemId,
      placed.position,
      placed.rotation,
      placedItems
    );

    if (!validation.valid) {
      return false;
    }

    for (const cell of validation.occupiedCells) {
      occupiedKeys.add(`${cell.x},${cell.y}`);
    }
  }

  for (const item of level.items) {
    if (!placedIds.has(item.id)) {
      return false;
    }
  }

  return occupiedKeys.size === level.cols * level.rows;
};

/**
 * Counts how many unique board cells are currently filled by placed items.
 */
export const countFilledCells = (
  level: LevelConfig,
  placedItems: readonly PlacedItem[]
): number => {
  const occupiedKeys = new Set<string>();
  for (const placed of placedItems) {
    const item = findItemById(level.items, placed.itemId);
    if (!item) continue;
    const cells = getOccupiedCells(item, placed.position, placed.rotation);
    for (const cell of cells) {
      if (
        cell.x >= 0 &&
        cell.x < level.cols &&
        cell.y >= 0 &&
        cell.y < level.rows
      ) {
        occupiedKeys.add(`${cell.x},${cell.y}`);
      }
    }
  }
  return occupiedKeys.size;
};

export type PlaceItemOutcome = {
  readonly state: GameState;
  readonly validation: PlacementValidationResult;
};

/**
 * Places an item from inventory or moves an already-placed item to a new position.
 * Invalid placements do not mutate placed items or increment `moves`.
 */
export const placeOrMoveItem = (
  level: LevelConfig,
  state: GameState,
  itemId: string,
  position: GridPosition,
  rotation: Rotation,
  nowMs: number
): PlaceItemOutcome => {
  const validation = validatePlacement(
    level,
    itemId,
    position,
    rotation,
    state.placedItems
  );

  if (!validation.valid) {
    return { state, validation };
  }

  const existing = state.placedItems.find((p) => p.itemId === itemId);
  if (
    existing &&
    existing.position.x === position.x &&
    existing.position.y === position.y &&
    existing.rotation === rotation
  ) {
    return {
      state: {
        ...state,
        selectedItemId: itemId,
      },
      validation,
    };
  }

  const nextPlaced: PlacedItem[] = [
    ...state.placedItems.filter((p) => p.itemId !== itemId),
    { itemId, position, rotation },
  ];
  const completed = isPuzzleComplete(level, nextPlaced);

  return {
    state: {
      ...state,
      placedItems: nextPlaced,
      selectedItemId: itemId,
      pendingRotations: {
        ...state.pendingRotations,
        [itemId]: rotation,
      },
      moves: state.moves + 1,
      startedAtMs: state.startedAtMs ?? nowMs,
      completedAtMs: completed ? nowMs : null,
      history: [...state.history, state.placedItems],
    },
    validation,
  };
};

/**
 * Returns a placed item back to the inventory.
 */
export const removeItemFromBoard = (
  state: GameState,
  itemId: string
): GameState => {
  const exists = state.placedItems.some((p) => p.itemId === itemId);
  if (!exists) {
    return {
      ...state,
      selectedItemId: itemId,
    };
  }

  return {
    ...state,
    placedItems: state.placedItems.filter((p) => p.itemId !== itemId),
    selectedItemId: itemId,
    completedAtMs: null,
    history: [...state.history, state.placedItems],
  };
};

export type RotateItemOutcome = {
  readonly state: GameState;
  readonly rotated: boolean;
  readonly validation: PlacementValidationResult | null;
};

/**
 * Rotates an item clockwise by 90 degrees.
 * If the item is in inventory, updates its pending rotation freely.
 * If the item is already on the board, validates the rotated footprint first.
 */
export const rotateItemInState = (
  level: LevelConfig,
  state: GameState,
  itemId: string,
  nowMs: number
): RotateItemOutcome => {
  const placed = state.placedItems.find((p) => p.itemId === itemId);

  if (!placed) {
    const currentRotation = state.pendingRotations[itemId] ?? 0;
    const rotatedValue = nextRotation(currentRotation);
    return {
      state: {
        ...state,
        selectedItemId: itemId,
        pendingRotations: {
          ...state.pendingRotations,
          [itemId]: rotatedValue,
        },
      },
      rotated: true,
      validation: null,
    };
  }

  const targetRotation = nextRotation(placed.rotation);
  const outcome = placeOrMoveItem(
    level,
    state,
    itemId,
    placed.position,
    targetRotation,
    nowMs
  );

  return {
    state: outcome.state,
    rotated: outcome.validation.valid,
    validation: outcome.validation,
  };
};

/**
 * Undoes the most recent successful placement or removal.
 */
export const undoLastMove = (state: GameState): GameState => {
  if (state.history.length === 0) {
    return state;
  }

  const previousPlaced = state.history[state.history.length - 1];
  if (!previousPlaced) {
    return state;
  }

  return {
    ...state,
    placedItems: previousPlaced,
    completedAtMs: null,
    history: state.history.slice(0, -1),
  };
};

export const resetLevelState = (level: LevelConfig): GameState =>
  createInitialGameState(level);

const isAtSolutionPosition = (
  placed: PlacedItem | undefined,
  solutionEntry: LevelSolutionEntry
): boolean =>
  placed !== undefined &&
  placed.position.x === solutionEntry.x &&
  placed.position.y === solutionEntry.y &&
  placed.rotation === solutionEntry.rotation;

/**
 * Selects the next helpful solution entry for the hint system.
 * Prioritizes items not yet on the board, then items not yet in their solution spot.
 */
export const getHintForState = (
  level: LevelConfig,
  state: GameState
): LevelSolutionEntry | null => {
  const placedById = new Map<string, PlacedItem>();
  for (const placed of state.placedItems) {
    placedById.set(placed.itemId, placed);
  }

  for (const entry of level.solution) {
    if (!placedById.has(entry.itemId)) {
      return entry;
    }
  }

  for (const entry of level.solution) {
    if (!isAtSolutionPosition(placedById.get(entry.itemId), entry)) {
      return entry;
    }
  }

  return null;
};

/**
 * Applies a hint by placing the suggested item in its verified solution spot.
 * If another misplaced item occupies any of those cells, it is returned to inventory first
 * so that hints always remain constructive and collision-free.
 */
export const applyHint = (
  level: LevelConfig,
  state: GameState,
  nowMs: number
): { readonly state: GameState; readonly hintedEntry: LevelSolutionEntry | null } => {
  const entry = getHintForState(level, state);
  if (!entry) {
    return { state, hintedEntry: null };
  }

  const targetItem = findItemById(level.items, entry.itemId);
  if (!targetItem) {
    return { state, hintedEntry: null };
  }

  const targetCells = getOccupiedCells(
    targetItem,
    { x: entry.x, y: entry.y },
    entry.rotation
  );
  const targetKeys = new Set(targetCells.map((c) => `${c.x},${c.y}`));

  const nonConflictingPlaced = state.placedItems.filter((placed) => {
    if (placed.itemId === entry.itemId) {
      return false;
    }
    const item = findItemById(level.items, placed.itemId);
    if (!item) {
      return false;
    }
    const cells = getOccupiedCells(item, placed.position, placed.rotation);
    return !cells.some((c) => targetKeys.has(`${c.x},${c.y}`));
  });

  const nextPlaced: PlacedItem[] = [
    ...nonConflictingPlaced,
    {
      itemId: entry.itemId,
      position: { x: entry.x, y: entry.y },
      rotation: entry.rotation,
    },
  ];
  const completed = isPuzzleComplete(level, nextPlaced);

  return {
    hintedEntry: entry,
    state: {
      ...state,
      placedItems: nextPlaced,
      selectedItemId: entry.itemId,
      pendingRotations: {
        ...state.pendingRotations,
        [entry.itemId]: entry.rotation,
      },
      moves: state.moves + 1,
      hintsUsed: state.hintsUsed + 1,
      startedAtMs: state.startedAtMs ?? nowMs,
      completedAtMs: completed ? nowMs : null,
      history: [...state.history, state.placedItems],
    },
  };
};
