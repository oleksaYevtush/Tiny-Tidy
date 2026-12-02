import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type { CompleteDailyResponse, DailyInfoResponse } from '../../shared/api';
import {
  formatUtcDateString,
  getDailyChallengeForDate,
  getDailyChallengeNumber,
  validateCompletionPayload,
} from '../../shared/game/index';

type ErrorResponse = {
  readonly status: 'error';
  readonly message: string;
};

type StoredPlayerScore = {
  readonly stars: 1 | 2 | 3;
  readonly moves: number;
};

const parseStoredScore = (raw: string | undefined): StoredPlayerScore | null => {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const record = parsed;
    if (
      'stars' in record &&
      'moves' in record &&
      (record.stars === 1 || record.stars === 2 || record.stars === 3) &&
      typeof record.moves === 'number'
    ) {
      return { stars: record.stars, moves: record.moves };
    }
    return null;
  } catch {
    return null;
  }
};

const getCompletionCountKey = (challengeId: string): string =>
  `daily:${challengeId}:completions`;

const getUserScoreKey = (challengeId: string, username: string): string =>
  `daily:${challengeId}:user:${username}`;

export const api = new Hono();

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

  try {
    const dateUtc = formatUtcDateString(new Date());
    const daily = getDailyChallengeForDate(dateUtc);
    const challengeNumber = getDailyChallengeNumber(dateUtc);
    const username = (await reddit.getCurrentUsername()) ?? 'traveler';

    const countKey = getCompletionCountKey(daily.challengeId);
    const [rawCount, rawUserScore] = await Promise.all([
      redis.get(countKey),
      username !== 'traveler'
        ? redis.get(getUserScoreKey(daily.challengeId, username))
        : Promise.resolve(undefined),
    ]);

    const completedCount = rawCount ? Number.parseInt(rawCount, 10) || 0 : 0;
    const storedScore = parseStoredScore(rawUserScore);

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
      playerCompleted: storedScore !== null,
      playerBestStars: storedScore?.stars ?? null,
      playerBestMoves: storedScore?.moves ?? null,
    });
  } catch (error) {
    console.error(`API Daily Error for post ${postId}:`, error);
    const message =
      error instanceof Error ? error.message : 'Failed to load daily challenge';
    return c.json<ErrorResponse>({ status: 'error', message }, 500);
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

  try {
    const rawBody: unknown = await c.req.json();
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
    const username = (await reddit.getCurrentUsername()) ?? 'traveler';
    const countKey = getCompletionCountKey(daily.challengeId);

    if (username === 'traveler') {
      const completedCount = await redis.incrBy(countKey, 1);
      return c.json<CompleteDailyResponse>({
        type: 'daily-complete',
        completedCount,
        playerCompleted: true,
        playerBestStars: body.stars,
        playerBestMoves: body.moves,
      });
    }

    const userKey = getUserScoreKey(daily.challengeId, username);
    const existingRaw = await redis.get(userKey);
    const existing = parseStoredScore(existingRaw);

    let completedCount: number;
    if (!existing) {
      completedCount = await redis.incrBy(countKey, 1);
    } else {
      const rawCount = await redis.get(countKey);
      completedCount = rawCount ? Number.parseInt(rawCount, 10) || 1 : 1;
    }

    const bestStars: 1 | 2 | 3 =
      existing && existing.stars > body.stars ? existing.stars : body.stars;
    const bestMoves =
      existing && existing.moves < body.moves ? existing.moves : body.moves;

    const nextScore: StoredPlayerScore = {
      stars: bestStars,
      moves: bestMoves,
    };
    await redis.set(userKey, JSON.stringify(nextScore));

    return c.json<CompleteDailyResponse>({
      type: 'daily-complete',
      completedCount,
      playerCompleted: true,
      playerBestStars: bestStars,
      playerBestMoves: bestMoves,
    });
  } catch (error) {
    console.error(`API Complete Error for post ${postId}:`, error);
    const message =
      error instanceof Error ? error.message : 'Failed to save completion';
    return c.json<ErrorResponse>({ status: 'error', message }, 500);
  }
});
