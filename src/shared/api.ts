import type { LeaderboardSnapshot } from './game/leaderboard.ts';
import type { PlacedItem } from './game/types.ts';

export type StreakInfo = {
  readonly current: number;
  readonly best: number;
  readonly lastSolvedDay: string | null;
  readonly available: boolean;
};

export type FlairStatus = {
  readonly badgeText: string | null;
  readonly milestoneTitle: string | null;
  readonly appliedToSubreddit: boolean;
};

export type SavedLevelResult = {
  readonly challengeId: string;
  readonly levelId: string;
  readonly levelNumber: number;
  readonly moves: number;
  readonly hintsUsed: number;
  readonly stars: 1 | 2 | 3;
  readonly timestamp: number;
  readonly placedItems: readonly PlacedItem[];
};

export type OnboardingState = {
  readonly demoSeen: boolean;
  readonly rotateHintSeen: boolean;
  readonly hintTooltipSeen: boolean;
};

export type UpdateOnboardingRequest = {
  readonly demoSeen?: boolean;
  readonly rotateHintSeen?: boolean;
  readonly hintTooltipSeen?: boolean;
};

export type UpdateOnboardingResponse = {
  readonly type: 'onboarding';
  readonly onboarding: OnboardingState;
};

export type DailyInfoResponse = {
  readonly type: 'daily-info';
  readonly postId: string;
  readonly dateUtc: string;
  readonly challengeId: string;
  readonly challengeNumber: number;
  readonly levelId: string;
  readonly levelTitle: string;
  readonly username: string;
  readonly completedCount: number;
  readonly streak: StreakInfo;
  readonly flair: FlairStatus;
  readonly onboarding: OnboardingState;
  readonly subscribed: boolean;
  readonly playerCompleted: boolean;
  readonly playerBestStars: 1 | 2 | 3 | null;
  readonly playerBestMoves: number | null;
  readonly savedResultsByLevel: Readonly<Record<string, SavedLevelResult>>;
  readonly sharedLevelsByLevel: Readonly<Record<string, boolean>>;
  readonly leaderboardsByLevel: Readonly<Record<string, LeaderboardSnapshot>>;
};

export type CompleteDailyRequest = {
  readonly challengeId: string;
  readonly levelId: string;
  readonly moves: number;
  readonly elapsedSeconds: number;
  readonly hintsUsed: number;
  readonly stars: 1 | 2 | 3;
  readonly placedItems?: readonly PlacedItem[];
};

export type CompleteDailyResponse = {
  readonly type: 'daily-complete';
  readonly completedCount: number;
  readonly streak: StreakInfo;
  readonly flair: FlairStatus;
  readonly playerCompleted: boolean;
  readonly playerBestStars: 1 | 2 | 3;
  readonly playerBestMoves: number;
  readonly savedResult: SavedLevelResult;
  readonly isNewBest: boolean;
  readonly leaderboard: LeaderboardSnapshot;
  readonly storageDegraded: boolean;
};

export type ShareCommentRequest = {
  readonly challengeId: string;
  readonly levelId: string;
  readonly includeGrid: boolean;
  readonly useSpoilerMarkup: boolean;
  readonly moves?: number;
  readonly placedItems?: readonly PlacedItem[];
};

export type ShareCommentResponse = {
  readonly type: 'daily-comment';
  readonly commentId: string;
  readonly commentText: string;
  readonly postId: string;
};

export type SubscribeResponse = {
  readonly type: 'subscribe';
  readonly subscribed: boolean;
};
