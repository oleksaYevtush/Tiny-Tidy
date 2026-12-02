import type { GameState, LevelConfig, ScoreSummary } from './types.ts';

/**
 * Awards 1 to 3 stars with a cozy, forgiving threshold:
 * - 3 stars: no hints and at most 2 extra moves beyond the item count
 * - 2 stars: at most 1 hint and at most 6 extra moves
 * - 1 star: any completed packing
 */
export const calculateStars = (
  moves: number,
  optimalMoves: number,
  hintsUsed: number
): 1 | 2 | 3 => {
  if (hintsUsed === 0 && moves <= optimalMoves + 2) {
    return 3;
  }
  if (hintsUsed <= 1 && moves <= optimalMoves + 6) {
    return 2;
  }
  return 1;
};

export const calculateScoreSummary = (
  level: LevelConfig,
  state: GameState
): ScoreSummary => {
  const optimalMoves = level.items.length;
  const elapsedMs =
    state.startedAtMs !== null && state.completedAtMs !== null
      ? Math.max(0, state.completedAtMs - state.startedAtMs)
      : 0;
  const elapsedSeconds = Math.round(elapsedMs / 1000);

  return {
    stars: calculateStars(state.moves, optimalMoves, state.hintsUsed),
    moves: state.moves,
    optimalMoves,
    elapsedSeconds,
    hintsUsed: state.hintsUsed,
  };
};

export const formatDuration = (totalSeconds: number): string => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  const paddedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;
  return `${minutes}:${paddedSeconds}`;
};
