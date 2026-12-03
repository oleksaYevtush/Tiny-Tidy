import { ALL_LEVELS } from './levels.ts';
import type { DailyChallenge, LevelConfig } from './types.ts';

const MS_PER_DAY = 86_400_000;
const EPOCH_UTC_DATE = '2026-12-01';

/**
 * Formats a Date into a stable UTC calendar date string (YYYY-MM-DD).
 */
export const formatUtcDateString = (date: Date): string =>
  date.toISOString().slice(0, 10);

export const getPreviousUtcDateString = (dateUtc: string): string => {
  const stamp = parseUtcDayStamp(dateUtc);
  return formatUtcDateString(new Date(stamp - MS_PER_DAY));
};

const parseUtcDayStamp = (dateUtc: string): number => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateUtc);
  if (!match) {
    return Date.UTC(2026, 11, 1);
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  return Date.UTC(year, monthIndex, day);
};

/**
 * Returns a 1-based challenge day number relative to the launch epoch.
 */
export const getDailyChallengeNumber = (dateUtc: string): number => {
  const epochMs = parseUtcDayStamp(EPOCH_UTC_DATE);
  const targetMs = parseUtcDayStamp(dateUtc);
  const diffDays = Math.floor((targetMs - epochMs) / MS_PER_DAY);
  return Math.max(1, diffDays + 1);
};

/**
 * Deterministically picks one level for a given UTC date so all players
 * receive the same puzzle on the same day.
 */
export const selectDailyLevel = (
  dateUtc: string,
  levels: readonly LevelConfig[] = ALL_LEVELS
): LevelConfig => {
  const firstLevel = levels[0];
  if (!firstLevel) {
    throw new Error('At least one level must be configured.');
  }
  const dayNumber = getDailyChallengeNumber(dateUtc);
  const index = (dayNumber - 1) % levels.length;
  return levels[index] ?? firstLevel;
};

export const getDailyChallengeForDate = (
  dateUtc: string,
  levels: readonly LevelConfig[] = ALL_LEVELS
): DailyChallenge => ({
  challengeId: `daily-${dateUtc}`,
  dateUtc,
  level: selectDailyLevel(dateUtc, levels),
});
