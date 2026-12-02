import { getLevelById } from './levels.ts';
import type { CompleteDailyRequest } from '../api.ts';

export type PayloadValidationResult =
  | { readonly ok: true; readonly data: CompleteDailyRequest }
  | { readonly ok: false; readonly error: string };

const MAX_MOVES = 500;
const MAX_ELAPSED_SECONDS = 86_400;
const MAX_HINTS = 50;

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

  return {
    ok: true,
    data: {
      challengeId,
      levelId,
      moves,
      elapsedSeconds,
      hintsUsed,
      stars,
    },
  };
};
