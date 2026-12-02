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
  readonly playerCompleted: boolean;
  readonly playerBestStars: 1 | 2 | 3 | null;
  readonly playerBestMoves: number | null;
};

export type CompleteDailyRequest = {
  readonly challengeId: string;
  readonly levelId: string;
  readonly moves: number;
  readonly elapsedSeconds: number;
  readonly hintsUsed: number;
  readonly stars: 1 | 2 | 3;
};

export type CompleteDailyResponse = {
  readonly type: 'daily-complete';
  readonly completedCount: number;
  readonly playerCompleted: boolean;
  readonly playerBestStars: 1 | 2 | 3;
  readonly playerBestMoves: number;
};
