import { getPreviousUtcDateString } from './dailyChallenge.ts';

export type StreakState = {
  readonly current: number;
  readonly best: number;
  readonly lastSolvedDay: string | null;
};

export type StreakFlairInfo = {
  readonly milestone: 3 | 7 | 30 | null;
  readonly title: string | null;
  readonly text: string;
};

export const INITIAL_STREAK_STATE: StreakState = {
  current: 0,
  best: 0,
  lastSolvedDay: null,
};

/**
 * Pure, idempotent streak transition for a solved level on a UTC calendar day (YYYY-MM-DD).
 * - Same day: returns prev unchanged (double clicks / multiple levels / parallel tabs never add +2).
 * - Consecutive day (lastSolvedDay === yesterday): increments current by 1.
 * - First day or after a gap: resets current to 1.
 * - Always maintains best = max(best, current).
 */
export const updateStreak = (
  prev: StreakState,
  todayUtc: string
): StreakState => {
  if (prev.lastSolvedDay === todayUtc) {
    return prev;
  }

  const yesterdayUtc = getPreviousUtcDateString(todayUtc);
  const nextCurrent =
    prev.lastSolvedDay !== null && prev.lastSolvedDay === yesterdayUtc
      ? prev.current + 1
      : 1;

  return {
    current: nextCurrent,
    best: Math.max(prev.best, nextCurrent),
    lastSolvedDay: todayUtc,
  };
};

/**
 * Computes the player's currently active streak when viewing today's state
 * before completing a puzzle today.
 */
export const getEffectiveStreakState = (
  stored: StreakState | null,
  todayUtc: string
): StreakState => {
  if (!stored) {
    return INITIAL_STREAK_STATE;
  }
  const yesterdayUtc = getPreviousUtcDateString(todayUtc);
  if (
    stored.lastSolvedDay === todayUtc ||
    stored.lastSolvedDay === yesterdayUtc
  ) {
    return stored;
  }
  return {
    current: 0,
    best: stored.best,
    lastSolvedDay: stored.lastSolvedDay,
  };
};

/**
 * Formats subreddit user flair text and milestone title for a given streak count.
 */
export const getStreakFlair = (streakDays: number): StreakFlairInfo | null => {
  if (streakDays <= 0) {
    return null;
  }
  if (streakDays >= 30) {
    const title = 'Cat Whisperer';
    return {
      milestone: 30,
      title,
      text: `🐱 ${streakDays}-day streak · ${title}`,
    };
  }
  if (streakDays >= 7) {
    const title = 'Purr Master';
    return {
      milestone: 7,
      title,
      text: `🐱 ${streakDays}-day streak · ${title}`,
    };
  }
  if (streakDays >= 3) {
    const title = 'Cozy Tidier';
    return {
      milestone: 3,
      title,
      text: `🐱 ${streakDays}-day streak · ${title}`,
    };
  }
  return {
    milestone: null,
    title: null,
    text: `🐱 ${streakDays}-day streak`,
  };
};
