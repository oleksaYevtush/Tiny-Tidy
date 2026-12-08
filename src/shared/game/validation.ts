import { getLevelById } from './levels.ts';
import type { CompleteDailyRequest, ShareCommentRequest } from '../api.ts';
import type { PlacedItem, Rotation } from './types.ts';

export type PayloadValidationResult =
  | { readonly ok: true; readonly data: CompleteDailyRequest }
  | { readonly ok: false; readonly error: string };

export type ShareCommentValidationResult =
  | { readonly ok: true; readonly data: ShareCommentRequest }
  | { readonly ok: false; readonly error: string };

const MAX_MOVES = 500;
const MAX_ELAPSED_SECONDS = 86_400;
const MAX_HINTS = 50;

const isRotation = (value: unknown): value is Rotation =>
  value === 0 || value === 90 || value === 180 || value === 270;

export const parsePlacedItems = (
  rawItems: unknown
): readonly PlacedItem[] | null => {
  if (!Array.isArray(rawItems)) {
    return null;
  }
  const parsed: PlacedItem[] = [];
  for (const entry of rawItems) {
    if (typeof entry !== 'object' || entry === null) {
      return null;
    }
    if (
      !('itemId' in entry) ||
      typeof entry.itemId !== 'string' ||
      !('position' in entry) ||
      typeof entry.position !== 'object' ||
      entry.position === null ||
      !('rotation' in entry) ||
      !isRotation(entry.rotation)
    ) {
      return null;
    }
    const pos = entry.position;
    if (
      !('x' in pos) ||
      !('y' in pos) ||
      typeof pos.x !== 'number' ||
      typeof pos.y !== 'number' ||
      !Number.isInteger(pos.x) ||
      !Number.isInteger(pos.y)
    ) {
      return null;
    }
    parsed.push({
      itemId: entry.itemId,
      position: { x: pos.x, y: pos.y },
      rotation: entry.rotation,
    });
  }
  return parsed;
};

/**
 * Validates and bounds-checks a daily completion submission to prevent
 * invalid payloads or Redis key pollution.
 */
export const validateCompletionPayload = (
  input: unknown,
  expectedChallengeId: string
): PayloadValidationResult => {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, error: 'Request body must be an object' };
  }

  const raw = input;
  const challengeId =
    'challengeId' in raw && typeof raw.challengeId === 'string'
      ? raw.challengeId.trim()
      : '';
  const levelId =
    'levelId' in raw && typeof raw.levelId === 'string'
      ? raw.levelId.trim()
      : '';
  const moves = 'moves' in raw && typeof raw.moves === 'number' ? raw.moves : -1;
  const elapsedSeconds =
    'elapsedSeconds' in raw && typeof raw.elapsedSeconds === 'number'
      ? raw.elapsedSeconds
      : -1;
  const hintsUsed =
    'hintsUsed' in raw && typeof raw.hintsUsed === 'number' ? raw.hintsUsed : -1;
  const stars = 'stars' in raw ? raw.stars : null;

  if (!challengeId || challengeId !== expectedChallengeId) {
    return { ok: false, error: 'Challenge ID does not match active daily challenge' };
  }

  const level = getLevelById(levelId);
  if (!level) {
    return { ok: false, error: 'Unknown level ID' };
  }

  if (stars !== 1 && stars !== 2 && stars !== 3) {
    return { ok: false, error: 'Stars must be 1, 2, or 3' };
  }

  if (
    !Number.isInteger(moves) ||
    moves < level.items.length ||
    moves > MAX_MOVES
  ) {
    return { ok: false, error: 'Invalid move count for level' };
  }

  if (
    !Number.isFinite(elapsedSeconds) ||
    elapsedSeconds < 0 ||
    elapsedSeconds > MAX_ELAPSED_SECONDS
  ) {
    return { ok: false, error: 'Invalid elapsed time' };
  }

  if (!Number.isInteger(hintsUsed) || hintsUsed < 0 || hintsUsed > MAX_HINTS) {
    return { ok: false, error: 'Invalid hint count' };
  }

  let placedItems: readonly PlacedItem[] | undefined;
  if ('placedItems' in raw && raw.placedItems !== undefined) {
    const parsed = parsePlacedItems(raw.placedItems);
    if (!parsed) {
      return { ok: false, error: 'Invalid placed items payload' };
    }
    placedItems = parsed;
  }

  return {
    ok: true,
    data: {
      challengeId,
      levelId,
      moves,
      elapsedSeconds,
      hintsUsed,
      stars,
      ...(placedItems ? { placedItems } : {}),
    },
  };
};

export const validateShareCommentPayload = (
  input: unknown,
  expectedChallengeId: string
): ShareCommentValidationResult => {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, error: 'Request body must be an object' };
  }

  const raw = input;
  const challengeId =
    'challengeId' in raw && typeof raw.challengeId === 'string'
      ? raw.challengeId.trim()
      : '';
  const levelId =
    'levelId' in raw && typeof raw.levelId === 'string'
      ? raw.levelId.trim()
      : '';
  const includeGrid =
    'includeGrid' in raw && typeof raw.includeGrid === 'boolean'
      ? raw.includeGrid
      : true;
  const useSpoilerMarkup =
    'useSpoilerMarkup' in raw && typeof raw.useSpoilerMarkup === 'boolean'
      ? raw.useSpoilerMarkup
      : true;

  if (!challengeId || challengeId !== expectedChallengeId) {
    return { ok: false, error: 'Challenge ID does not match active daily challenge' };
  }

  const level = getLevelById(levelId);
  if (!level) {
    return { ok: false, error: 'Unknown level ID' };
  }

  let moves: number | undefined;
  if ('moves' in raw && raw.moves !== undefined) {
    if (
      typeof raw.moves !== 'number' ||
      !Number.isInteger(raw.moves) ||
      raw.moves < level.items.length ||
      raw.moves > MAX_MOVES
    ) {
      return { ok: false, error: 'Invalid move count for share comment' };
    }
    moves = raw.moves;
  }

  let placedItems: readonly PlacedItem[] | undefined;
  if ('placedItems' in raw && raw.placedItems !== undefined) {
    const parsed = parsePlacedItems(raw.placedItems);
    if (!parsed) {
      return { ok: false, error: 'Invalid placed items for share comment' };
    }
    placedItems = parsed;
  }

  return {
    ok: true,
    data: {
      challengeId,
      levelId,
      includeGrid,
      useSpoilerMarkup,
      ...(moves !== undefined ? { moves } : {}),
      ...(placedItems ? { placedItems } : {}),
    },
  };
};
