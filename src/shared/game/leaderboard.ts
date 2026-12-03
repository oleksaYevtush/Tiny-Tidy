const EPOCH_OFFSET_MS = Date.UTC(2026, 0, 1);
const TIMESTAMP_BUCKET = 10_000_000_000_000; // 1e13 ms (~317 years), keeps moves <= 800 exact within 53-bit integer precision
const MAX_ENCODABLE_MOVES = 800;

export type LeaderboardEntry = {
  readonly rank: number;
  readonly username: string;
  readonly moves: number;
  readonly timestamp: number;
  readonly isCurrentUser: boolean;
};

export type LeaderboardSnapshot = {
  readonly topEntries: readonly LeaderboardEntry[];
  readonly currentUserRank: number | null;
  readonly currentUserMoves: number | null;
  readonly totalPlayers: number;
};

/**
 * Encodes (moves, timestampMs) into a single IEEE-754 safe integer score for Redis ZSET:
 * fewer moves always sort first; ties break by earlier timestamp.
 */
export const encodeLeaderboardScore = (
  moves: number,
  timestampMs: number
): number => {
  const clampedMoves = Math.max(
    1,
    Math.min(MAX_ENCODABLE_MOVES, Math.floor(moves))
  );
  const relativeMs = Math.max(
    0,
    Math.min(TIMESTAMP_BUCKET - 1, Math.floor(timestampMs - EPOCH_OFFSET_MS))
  );
  return clampedMoves * TIMESTAMP_BUCKET + relativeMs;
};

export const decodeLeaderboardScore = (
  score: number
): { readonly moves: number; readonly timestamp: number } => {
  const moves = Math.floor(score / TIMESTAMP_BUCKET);
  const relativeMs = score % TIMESTAMP_BUCKET;
  return {
    moves,
    timestamp: relativeMs + EPOCH_OFFSET_MS,
  };
};
