import { Hono } from 'hono';
import {
  context as devvitContext,
  redis as devvitRedis,
  reddit as devvitReddit,
} from '@devvit/web/server';
import type { ServerRuntime } from '../runtime';
import type {
  CompleteDailyResponse,
  DailyInfoResponse,
  FlairStatus,
  OnboardingState,
  SavedLevelResult,
  ShareCommentResponse,
  StreakInfo,
  SubscribeResponse,
  UpdateOnboardingResponse,
} from '../../shared/api';
import {
  ALL_LEVELS,
  buildShareCommentText,
  buildShareGrid,
  decodeLeaderboardScore,
  encodeLeaderboardScore,
  formatUtcDateString,
  getDailyChallengeForDate,
  getDailyChallengeNumber,
  getEffectiveStreakState,
  getLevelById,
  getStreakFlair,
  INITIAL_STREAK_STATE,
  parsePlacedItems,
  solutionEntriesToPlacedItems,
  updateStreak,
  validateCompletionPayload,
  validateShareCommentPayload,
  type LeaderboardEntry,
  type LeaderboardSnapshot,
  type StreakState,
} from '../../shared/game/index';

type ErrorResponse = {
  readonly status: 'error';
  readonly message: string;
};

const TTL_30_DAYS_SECONDS = 30 * 24 * 60 * 60;
const TTL_7_DAYS_SECONDS = 7 * 24 * 60 * 60;

const EMPTY_LEADERBOARD: LeaderboardSnapshot = {
  topEntries: [],
  currentUserRank: null,
  currentUserMoves: null,
  totalPlayers: 0,
};

const userLocks = new Map<string, Promise<unknown>>();

const withUserLock = async <T>(
  lockKey: string,
  task: () => Promise<T>
): Promise<T> => {
  const prev = userLocks.get(lockKey) ?? Promise.resolve();
  const next = prev.catch(() => undefined).then(task);
  const tracked = next.then(
    () => undefined,
    () => undefined
  );
  userLocks.set(lockKey, tracked);
  try {
    return await next;
  } finally {
    if (userLocks.get(lockKey) === tracked) {
      userLocks.delete(lockKey);
    }
  }
};

const sanitizeUsername = (raw: string | undefined): string => {
  const cleaned = (raw ?? 'traveler').trim().replace(/\s+/g, '_');
  return cleaned.length > 0 ? cleaned.slice(0, 64) : 'traveler';
};

const parseStoredLevelResult = (
  raw: string | undefined
): SavedLevelResult | null => {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    if (
      !('challengeId' in parsed) ||
      typeof parsed.challengeId !== 'string' ||
      !('levelId' in parsed) ||
      typeof parsed.levelId !== 'string' ||
      !('levelNumber' in parsed) ||
      typeof parsed.levelNumber !== 'number' ||
      !('moves' in parsed) ||
      typeof parsed.moves !== 'number' ||
      !('hintsUsed' in parsed) ||
      typeof parsed.hintsUsed !== 'number' ||
      !('stars' in parsed) ||
      (parsed.stars !== 1 && parsed.stars !== 2 && parsed.stars !== 3) ||
      !('timestamp' in parsed) ||
      typeof parsed.timestamp !== 'number'
    ) {
      return null;
    }

    const level = getLevelById(parsed.levelId);
    const parsedPlacements =
      'placedItems' in parsed ? parsePlacedItems(parsed.placedItems) : null;
    const placedItems =
      parsedPlacements ??
      (level ? solutionEntriesToPlacedItems(level.solution) : []);

    return {
      challengeId: parsed.challengeId,
      levelId: parsed.levelId,
      levelNumber: parsed.levelNumber,
      moves: parsed.moves,
      hintsUsed: parsed.hintsUsed,
      stars: parsed.stars,
      timestamp: parsed.timestamp,
      placedItems,
    };
  } catch {
    return null;
  }
};

const parseStoredStreak = (raw: string | undefined): StreakState | null => {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    if (
      'current' in parsed &&
      typeof parsed.current === 'number' &&
      Number.isInteger(parsed.current) &&
      parsed.current >= 0 &&
      'best' in parsed &&
      typeof parsed.best === 'number' &&
      Number.isInteger(parsed.best) &&
      parsed.best >= 0 &&
      'lastSolvedDay' in parsed &&
      (parsed.lastSolvedDay === null || typeof parsed.lastSolvedDay === 'string')
    ) {
      return {
        current: parsed.current,
        best: Math.max(parsed.best, parsed.current),
        lastSolvedDay: parsed.lastSolvedDay,
      };
    }
    return null;
  } catch {
    return null;
  }
};

const isBetterResult = (
  candidate: SavedLevelResult,
  existing: SavedLevelResult
): boolean => {
  if (candidate.moves < existing.moves) {
    return true;
  }
  if (
    candidate.moves === existing.moves &&
    candidate.hintsUsed < existing.hintsUsed
  ) {
    return true;
  }
  return false;
};

const getCompletionCountKey = (challengeId: string): string =>
  `daily:${challengeId}:completions`;

const getUserLevelScoreKey = (
  challengeId: string,
  levelId: string,
  username: string
): string => `daily:${challengeId}:level:${levelId}:user:${username}`;

const getUserLevelSharedKey = (
  challengeId: string,
  levelId: string,
  username: string
): string => `daily:${challengeId}:level:${levelId}:shared:${username}`;

const getLeaderboardKey = (challengeId: string, levelId: string): string =>
  `daily:${challengeId}:level:${levelId}:leaderboard`;

const getUserStreakKey = (username: string): string =>
  `user:${username}:streak`;

const getUserSubscribedKey = (username: string): string =>
  `user:${username}:subscribed`;

const getUserFlairAppliedKey = (username: string): string =>
  `user:${username}:flairApplied`;

const getUserOnboardingKey = (username: string): string =>
  `user:${username}:onboarding`;

const DEFAULT_ONBOARDING_STATE: OnboardingState = {
  demoSeen: false,
  rotateHintSeen: false,
  hintTooltipSeen: false,
};

const parseStoredOnboarding = (raw: string | undefined): OnboardingState => {
  if (!raw) return DEFAULT_ONBOARDING_STATE;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_ONBOARDING_STATE;
    }
    return {
      demoSeen: 'demoSeen' in parsed && parsed.demoSeen === true,
      rotateHintSeen:
        'rotateHintSeen' in parsed && parsed.rotateHintSeen === true,
      hintTooltipSeen:
        'hintTooltipSeen' in parsed && parsed.hintTooltipSeen === true,
    };
  } catch {
    return DEFAULT_ONBOARDING_STATE;
  }
};

const buildFlairStatus = (
  streakDays: number,
  appliedToSubreddit: boolean
): FlairStatus => {
  const info = getStreakFlair(streakDays);
  if (!info) {
    return {
      badgeText: null,
      milestoneTitle: null,
      appliedToSubreddit: false,
    };
  }
  return {
    badgeText: info.text,
    milestoneTitle: info.title,
    appliedToSubreddit,
  };
};

export const createApiRouter = (
  runtime: ServerRuntime = {
    context: devvitContext,
    redis: devvitRedis,
    reddit: devvitReddit,
  }
): Hono => {
  const { context, redis, reddit } = runtime;

  const readLeaderboardSnapshot = async (
    challengeId: string,
    levelId: string,
    username: string
  ): Promise<LeaderboardSnapshot> => {
    const key = getLeaderboardKey(challengeId, levelId);
    const [rawTop, rawRank, rawScore, totalPlayers] = await Promise.all([
      redis.zRange(key, 0, 9),
      redis.zRank(key, username),
      redis.zScore(key, username),
      redis.zCard(key),
    ]);

    const topEntries: LeaderboardEntry[] = rawTop.map((row, idx) => {
      const decoded = decodeLeaderboardScore(row.score);
      return {
        rank: idx + 1,
        username: row.member,
        moves: decoded.moves,
        timestamp: decoded.timestamp,
        isCurrentUser: row.member === username,
      };
    });

    const currentUserMoves =
      rawScore !== undefined ? decodeLeaderboardScore(rawScore).moves : null;

    return {
      topEntries,
      currentUserRank: rawRank !== undefined ? rawRank + 1 : null,
      currentUserMoves,
      totalPlayers,
    };
  };

  const tryApplySubredditFlair = async (
    username: string,
    flairText: string
  ): Promise<boolean> => {
    const subredditName = context.subredditName;
    if (!subredditName) {
      return false;
    }
    try {
      await reddit.setUserFlair({
        subredditName,
        username,
        text: flairText,
        textColor: 'light',
        backgroundColor: '#8B5D41',
      });
      return true;
    } catch {
      return false;
    }
  };

  const api = new Hono();

  api.get('/daily', async (c) => {
  const { postId } = context;

  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  const dateUtc = formatUtcDateString(new Date());
  const daily = getDailyChallengeForDate(dateUtc);
  const challengeNumber = getDailyChallengeNumber(dateUtc);
  const username = sanitizeUsername(
    await reddit.getCurrentUsername().catch(() => undefined)
  );

  try {
    const countKey = getCompletionCountKey(daily.challengeId);
    const [
      rawCount,
      rawStreak,
      rawSubscribed,
      rawFlairApplied,
      rawOnboarding,
      ...levelRows
    ] = await Promise.all([
      redis.get(countKey),
      redis.get(getUserStreakKey(username)),
      redis.get(getUserSubscribedKey(username)),
      redis.get(getUserFlairAppliedKey(username)),
      redis.get(getUserOnboardingKey(username)),
      ...ALL_LEVELS.map(async (lvl) => {
        const [scoreRaw, sharedRaw, leaderboard] = await Promise.all([
          redis.get(getUserLevelScoreKey(daily.challengeId, lvl.id, username)),
          redis.get(getUserLevelSharedKey(daily.challengeId, lvl.id, username)),
          readLeaderboardSnapshot(daily.challengeId, lvl.id, username),
        ]);
        return {
          levelId: lvl.id,
          score: parseStoredLevelResult(scoreRaw),
          shared: sharedRaw === '1',
          leaderboard,
        };
      }),
    ]);

    const completedCount = rawCount ? Number.parseInt(rawCount, 10) || 0 : 0;
    const effectiveStreak = getEffectiveStreakState(
      parseStoredStreak(rawStreak),
      dateUtc
    );
    const streakInfo: StreakInfo = {
      ...effectiveStreak,
      available: true,
    };
    const flair = buildFlairStatus(
      effectiveStreak.current,
      rawFlairApplied === '1'
    );
    const onboarding = parseStoredOnboarding(rawOnboarding);
    const subscribed = rawSubscribed === '1';

    const savedResultsByLevel: Record<string, SavedLevelResult> = {};
    const sharedLevelsByLevel: Record<string, boolean> = {};
    const leaderboardsByLevel: Record<string, LeaderboardSnapshot> = {};
    for (const row of levelRows) {
      if (row.score) {
        savedResultsByLevel[row.levelId] = row.score;
      }
      if (row.shared) {
        sharedLevelsByLevel[row.levelId] = true;
      }
      leaderboardsByLevel[row.levelId] = row.leaderboard;
    }

    const dailyLevelSaved = savedResultsByLevel[daily.level.id] ?? null;

    return c.json<DailyInfoResponse>({
      type: 'daily-info',
      postId,
      dateUtc,
      challengeId: daily.challengeId,
      challengeNumber,
      levelId: daily.level.id,
      levelTitle: daily.level.title,
      username,
      completedCount,
      streak: streakInfo,
      flair,
      onboarding,
      subscribed,
      playerCompleted: dailyLevelSaved !== null,
      playerBestStars: dailyLevelSaved?.stars ?? null,
      playerBestMoves: dailyLevelSaved?.moves ?? null,
      savedResultsByLevel,
      sharedLevelsByLevel,
      leaderboardsByLevel,
    });
  } catch (error) {
    console.error(`API Daily Redis degraded for post ${postId}:`, error);
    const emptyLeaderboards: Record<string, LeaderboardSnapshot> = {};
    for (const lvl of ALL_LEVELS) {
      emptyLeaderboards[lvl.id] = EMPTY_LEADERBOARD;
    }
    return c.json<DailyInfoResponse>({
      type: 'daily-info',
      postId,
      dateUtc,
      challengeId: daily.challengeId,
      challengeNumber,
      levelId: daily.level.id,
      levelTitle: daily.level.title,
      username,
      completedCount: 0,
      streak: { ...INITIAL_STREAK_STATE, available: false },
      flair: {
        badgeText: null,
        milestoneTitle: null,
        appliedToSubreddit: false,
      },
      onboarding: DEFAULT_ONBOARDING_STATE,
      subscribed: false,
      playerCompleted: false,
      playerBestStars: null,
      playerBestMoves: null,
      savedResultsByLevel: {},
      sharedLevelsByLevel: {},
      leaderboardsByLevel: emptyLeaderboards,
    });
  }
});

api.post('/daily/complete', async (c) => {
  const { postId } = context;

  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Invalid JSON request body' },
      400
    );
  }

  const dateUtc = formatUtcDateString(new Date());
  const daily = getDailyChallengeForDate(dateUtc);
  const validated = validateCompletionPayload(rawBody, daily.challengeId);

  if (!validated.ok) {
    return c.json<ErrorResponse>(
      { status: 'error', message: validated.error },
      400
    );
  }

  const body = validated.data;
  const level = getLevelById(body.levelId);
  if (!level) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Unknown level ID' },
      400
    );
  }

  const username = sanitizeUsername(
    await reddit.getCurrentUsername().catch(() => undefined)
  );
  const nowTimestamp = Date.now();
  const candidate: SavedLevelResult = {
    challengeId: daily.challengeId,
    levelId: level.id,
    levelNumber: level.number,
    moves: body.moves,
    hintsUsed: body.hintsUsed,
    stars: body.stars,
    timestamp: nowTimestamp,
    placedItems:
      body.placedItems ?? solutionEntriesToPlacedItems(level.solution),
  };

  return await withUserLock(`${daily.challengeId}:${username}`, async () => {
    try {
      const countKey = getCompletionCountKey(daily.challengeId);
      const userLevelKey = getUserLevelScoreKey(
        daily.challengeId,
        level.id,
        username
      );
      const streakKey = getUserStreakKey(username);
      const leaderboardKey = getLeaderboardKey(daily.challengeId, level.id);

      const [existingRaw, streakRaw, currentCountRaw, existingLbScore] =
        await Promise.all([
          redis.get(userLevelKey),
          redis.get(streakKey),
          redis.get(countKey),
          redis.zScore(leaderboardKey, username),
        ]);

      const existing = parseStoredLevelResult(existingRaw);
      const completedCount = !existing
        ? await redis.incrBy(countKey, 1)
        : Number.parseInt(currentCountRaw ?? '1', 10) || 1;
      if (!existing) {
        await redis.expire(countKey, TTL_30_DAYS_SECONDS);
      }

      const prevStreak = parseStoredStreak(streakRaw) ?? INITIAL_STREAK_STATE;
      const nextStreak = updateStreak(prevStreak, dateUtc);
      const streakChanged =
        nextStreak.lastSolvedDay !== prevStreak.lastSolvedDay ||
        nextStreak.current !== prevStreak.current ||
        nextStreak.best !== prevStreak.best;

      if (streakChanged) {
        await redis.set(streakKey, JSON.stringify(nextStreak));
      }

      const shouldUpdateScore = !existing || isBetterResult(candidate, existing);
      const persisted = shouldUpdateScore ? candidate : existing;

      if (shouldUpdateScore) {
        await redis.set(userLevelKey, JSON.stringify(persisted));
        await redis.expire(userLevelKey, TTL_30_DAYS_SECONDS);
      }

      const candidateLbScore = encodeLeaderboardScore(
        persisted.moves,
        persisted.timestamp
      );
      if (
        existingLbScore === undefined ||
        candidateLbScore < existingLbScore
      ) {
        await redis.zAdd(leaderboardKey, {
          member: username,
          score: candidateLbScore,
        });
        await redis.expire(leaderboardKey, TTL_30_DAYS_SECONDS);
      }

      let appliedToSubreddit =
        (await redis.get(getUserFlairAppliedKey(username))) === '1';
      const flairInfo = getStreakFlair(nextStreak.current);
      if (flairInfo && (streakChanged || !appliedToSubreddit)) {
        appliedToSubreddit = await tryApplySubredditFlair(
          username,
          flairInfo.text
        );
        await redis.set(
          getUserFlairAppliedKey(username),
          appliedToSubreddit ? '1' : '0'
        );
      }

      const leaderboard = await readLeaderboardSnapshot(
        daily.challengeId,
        level.id,
        username
      );

      return c.json<CompleteDailyResponse>({
        type: 'daily-complete',
        completedCount,
        streak: { ...nextStreak, available: true },
        flair: buildFlairStatus(nextStreak.current, appliedToSubreddit),
        playerCompleted: true,
        playerBestStars: persisted.stars,
        playerBestMoves: persisted.moves,
        savedResult: persisted,
        isNewBest: shouldUpdateScore,
        leaderboard,
        storageDegraded: false,
      });
    } catch (error) {
      console.error(`API Complete Redis degraded for post ${postId}:`, error);
      return c.json<CompleteDailyResponse>({
        type: 'daily-complete',
        completedCount: 0,
        streak: { ...INITIAL_STREAK_STATE, available: false },
        flair: {
          badgeText: null,
          milestoneTitle: null,
          appliedToSubreddit: false,
        },
        playerCompleted: true,
        playerBestStars: candidate.stars,
        playerBestMoves: candidate.moves,
        savedResult: candidate,
        isNewBest: true,
        leaderboard: EMPTY_LEADERBOARD,
        storageDegraded: true,
      });
    }
  });
});

api.get('/daily/leaderboard', async (c) => {
  const dateUtc = formatUtcDateString(new Date());
  const daily = getDailyChallengeForDate(dateUtc);
  const levelId = c.req.query('levelId') ?? daily.level.id;
  const level = getLevelById(levelId);
  if (!level) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Unknown level ID' },
      400
    );
  }
  const username = sanitizeUsername(
    await reddit.getCurrentUsername().catch(() => undefined)
  );
  try {
    const leaderboard = await readLeaderboardSnapshot(
      daily.challengeId,
      level.id,
      username
    );
    return c.json({
      type: 'daily-leaderboard',
      challengeId: daily.challengeId,
      levelId: level.id,
      leaderboard,
    });
  } catch {
    return c.json({
      type: 'daily-leaderboard',
      challengeId: daily.challengeId,
      levelId: level.id,
      leaderboard: EMPTY_LEADERBOARD,
    });
  }
});

api.post('/daily/comment', async (c) => {
  const { postId } = context;

  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  try {
    const rawBody: unknown = await c.req.json();
    const dateUtc = formatUtcDateString(new Date());
    const daily = getDailyChallengeForDate(dateUtc);
    const challengeNumber = getDailyChallengeNumber(dateUtc);
    const validated = validateShareCommentPayload(rawBody, daily.challengeId);

    if (!validated.ok) {
      return c.json<ErrorResponse>(
        { status: 'error', message: validated.error },
        400
      );
    }

    const body = validated.data;
    const level = getLevelById(body.levelId);
    if (!level) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Unknown level ID' },
        400
      );
    }

    const username = sanitizeUsername(
      await reddit.getCurrentUsername().catch(() => undefined)
    );

    const [savedRaw, streakRaw, flairAppliedRaw] = await Promise.all([
      redis
        .get(getUserLevelScoreKey(daily.challengeId, level.id, username))
        .catch(() => undefined),
      redis.get(getUserStreakKey(username)).catch(() => undefined),
      redis.get(getUserFlairAppliedKey(username)).catch(() => undefined),
    ]);

    const saved = parseStoredLevelResult(savedRaw);
    const effectiveStreak = getEffectiveStreakState(
      parseStoredStreak(streakRaw),
      dateUtc
    );
    const flairInfo = getStreakFlair(effectiveStreak.current);
    const flairApplied = flairAppliedRaw === '1';

    const moves = saved?.moves ?? body.moves ?? level.items.length;
    const placedItems =
      saved?.placedItems ??
      body.placedItems ??
      solutionEntriesToPlacedItems(level.solution);

    const grid = buildShareGrid({ level, placedItems });
    const commentText = buildShareCommentText({
      challengeNumber,
      levelNumber: level.number,
      moves,
      grid,
      includeGrid: body.includeGrid,
      useSpoilerMarkup: body.useSpoilerMarkup,
      flairBadge: !flairApplied && flairInfo ? flairInfo.text : null,
    });

    const comment = await reddit.submitComment({
      id: postId,
      text: commentText,
      runAs: 'APP',
    });

    const sharedKey = getUserLevelSharedKey(
      daily.challengeId,
      level.id,
      username
    );
    await redis.set(sharedKey, '1').catch(() => undefined);
    await redis.expire(sharedKey, TTL_7_DAYS_SECONDS).catch(() => undefined);

    return c.json<ShareCommentResponse>({
      type: 'daily-comment',
      commentId: comment.id,
      commentText,
      postId,
    });
  } catch (error) {
    console.error(`API Comment Error for post ${postId}:`, error);
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Could not post your comment right now. Please try again.',
      },
      502
    );
  }
});

api.get('/daily/comments', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json({ comments: [] });
  }
  const raw = await redis.get(`mock:comments:${postId}`).catch(() => undefined);
  if (!raw) {
    return c.json({ comments: [] });
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return c.json({ comments: Array.isArray(parsed) ? parsed : [] });
  } catch {
    return c.json({ comments: [] });
  }
});

api.post('/onboarding', async (c) => {
  try {
    const rawBody: unknown = await c.req.json().catch(() => ({}));
    const username = sanitizeUsername(
      await reddit.getCurrentUsername().catch(() => undefined)
    );
    const key = getUserOnboardingKey(username);
    const current = parseStoredOnboarding(
      await redis.get(key).catch(() => undefined)
    );

    const next: OnboardingState = {
      demoSeen:
        current.demoSeen ||
        (typeof rawBody === 'object' &&
          rawBody !== null &&
          'demoSeen' in rawBody &&
          rawBody.demoSeen === true),
      rotateHintSeen:
        current.rotateHintSeen ||
        (typeof rawBody === 'object' &&
          rawBody !== null &&
          'rotateHintSeen' in rawBody &&
          rawBody.rotateHintSeen === true),
      hintTooltipSeen:
        current.hintTooltipSeen ||
        (typeof rawBody === 'object' &&
          rawBody !== null &&
          'hintTooltipSeen' in rawBody &&
          rawBody.hintTooltipSeen === true),
    };

    await redis.set(key, JSON.stringify(next)).catch(() => undefined);

    return c.json<UpdateOnboardingResponse>({
      type: 'onboarding',
      onboarding: next,
    });
  } catch {
    return c.json<UpdateOnboardingResponse>({
      type: 'onboarding',
      onboarding: DEFAULT_ONBOARDING_STATE,
    });
  }
});

api.post('/subscribe', async (c) => {
  try {
    const username = sanitizeUsername(
      await reddit.getCurrentUsername().catch(() => undefined)
    );
    await reddit.subscribeToCurrentSubreddit();
    await redis.set(getUserSubscribedKey(username), '1').catch(() => undefined);
    return c.json<SubscribeResponse>({
      type: 'subscribe',
      subscribed: true,
    });
  } catch (error) {
    console.error('API Subscribe Error:', error);
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Could not subscribe right now. Please try again.',
      },
      502
    );
  }
  });

  return api;
};

export const api = createApiRouter();
