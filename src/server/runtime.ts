export type ServerRuntime = {
  readonly context: {
    readonly postId: `t3_${string}` | undefined;
    readonly subredditName: string | undefined;
  };
  readonly redis: {
    get: (key: string) => Promise<string | undefined>;
    set: (key: string, value: string) => Promise<string>;
    incrBy: (key: string, value: number) => Promise<number>;
    expire: (key: string, seconds: number) => Promise<void>;
    zAdd: (
      key: string,
      ...members: { member: string; score: number }[]
    ) => Promise<number>;
    zScore: (key: string, member: string) => Promise<number | undefined>;
    zCard: (key: string) => Promise<number>;
    zRank: (key: string, member: string) => Promise<number | undefined>;
    zRange: (
      key: string,
      start: number,
      stop: number
    ) => Promise<{ member: string; score: number }[]>;
  };
  readonly reddit: {
    getCurrentUsername: () => Promise<string | undefined>;
    submitComment: (options: {
      id: `t1_${string}` | `t3_${string}`;
      text: string;
      runAs?: 'APP' | 'USER';
    }) => Promise<{ id: string }>;
    subscribeToCurrentSubreddit: () => Promise<void>;
    setUserFlair: (options: {
      subredditName: string;
      username: string;
      text?: string;
      textColor?: 'light' | 'dark';
      backgroundColor?: string;
    }) => Promise<void>;
  };
};
