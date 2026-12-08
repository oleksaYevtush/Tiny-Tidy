// MOCKED — in-memory Devvit server primitives, data lost on container sleep
const kvStore = new Map<string, string>();
const zsetStore = new Map<string, Map<string, number>>();
const ttlStore = new Map<string, number>();

export type MockPostedComment = {
  readonly id: string;
  readonly postId: string;
  readonly text: string;
  readonly runAs: 'APP' | 'USER';
  readonly createdAt: number;
};

const postedComments: MockPostedComment[] = [];

const purgeIfExpired = (key: string): void => {
  const expiresAt = ttlStore.get(key);
  if (expiresAt !== undefined && Date.now() >= expiresAt) {
    ttlStore.delete(key);
    kvStore.delete(key);
    zsetStore.delete(key);
  }
};

export const context = {
  postId: 't3_local_daily_post' as const,
  subredditName: 'tiny_tidy',
};

export const redis = {
  get: async (key: string): Promise<string | undefined> => {
    purgeIfExpired(key);
    return kvStore.get(key);
  },
  set: async (key: string, value: string): Promise<string> => {
    ttlStore.delete(key);
    kvStore.set(key, value);
    return 'OK';
  },
  del: async (key: string): Promise<number> => {
    ttlStore.delete(key);
    const deletedKv = kvStore.delete(key);
    const deletedZset = zsetStore.delete(key);
    return deletedKv || deletedZset ? 1 : 0;
  },
  incrBy: async (key: string, increment: number): Promise<number> => {
    purgeIfExpired(key);
    const current = Number.parseInt(kvStore.get(key) ?? '0', 10) || 0;
    const next = current + increment;
    kvStore.set(key, String(next));
    return next;
  },
  expire: async (key: string, seconds: number): Promise<void> => {
    if (seconds <= 0) {
      ttlStore.delete(key);
      kvStore.delete(key);
      zsetStore.delete(key);
      return;
    }
    ttlStore.set(key, Date.now() + seconds * 1000);
  },
  zAdd: async (
    key: string,
    ...members: readonly { readonly member: string; readonly score: number }[]
  ): Promise<number> => {
    purgeIfExpired(key);
    let set = zsetStore.get(key);
    if (!set) {
      set = new Map<string, number>();
      zsetStore.set(key, set);
    }
    let added = 0;
    for (const entry of members) {
      if (!set.has(entry.member)) {
        added += 1;
      }
      set.set(entry.member, entry.score);
    }
    return added;
  },
  zScore: async (key: string, member: string): Promise<number | undefined> => {
    purgeIfExpired(key);
    return zsetStore.get(key)?.get(member);
  },
  zCard: async (key: string): Promise<number> => {
    purgeIfExpired(key);
    return zsetStore.get(key)?.size ?? 0;
  },
  zRank: async (key: string, member: string): Promise<number | undefined> => {
    purgeIfExpired(key);
    const set = zsetStore.get(key);
    if (!set || !set.has(member)) return undefined;
    const sorted = Array.from(set.entries()).sort((a, b) =>
      a[1] !== b[1] ? a[1] - b[1] : a[0].localeCompare(b[0])
    );
    const idx = sorted.findIndex(([m]) => m === member);
    return idx >= 0 ? idx : undefined;
  },
  zRange: async (
    key: string,
    start: number,
    stop: number
  ): Promise<{ member: string; score: number }[]> => {
    purgeIfExpired(key);
    const set = zsetStore.get(key);
    if (!set) return [];
    const sorted = Array.from(set.entries())
      .sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : a[0].localeCompare(b[0])))
      .map(([member, score]) => ({ member, score }));
    const len = sorted.length;
    if (len === 0) return [];
    const normStart = start < 0 ? Math.max(0, len + start) : start;
    const normStop = stop < 0 ? len + stop : Math.min(len - 1, stop);
    if (normStart > normStop || normStart >= len) return [];
    return sorted.slice(normStart, normStop + 1);
  },
};

export const reddit = {
  getCurrentUsername: async (): Promise<string | undefined> => 'traveler',
  submitCustomPost: async (_options: {
    readonly title: string;
  }): Promise<{ readonly id: string }> => ({
    id: `t3_local_post_${Date.now()}`,
  }),
  submitComment: async (options: {
    readonly id: string;
    readonly text: string;
    readonly runAs?: 'APP' | 'USER';
  }): Promise<{ readonly id: string }> => {
    const commentId = `t1_local_comment_${postedComments.length + 1}`;
    const entry: MockPostedComment = {
      id: commentId,
      postId: options.id,
      text: options.text,
      runAs: options.runAs ?? 'APP',
      createdAt: Date.now(),
    };
    postedComments.push(entry);
    await redis.set(
      `mock:comments:${options.id}`,
      JSON.stringify(postedComments.filter((c) => c.postId === options.id))
    );
    return { id: commentId };
  },
  subscribeToCurrentSubreddit: async (): Promise<void> => {
    await redis.set(`mock:subscribed:${context.subredditName}`, '1');
  },
  setUserFlair: async (options: {
    readonly subredditName: string;
    readonly username: string;
    readonly text?: string;
    readonly textColor?: 'light' | 'dark';
    readonly backgroundColor?: string;
  }): Promise<void> => {
    await redis.set(
      `mock:flair:${options.subredditName}:${options.username}`,
      JSON.stringify({
        text: options.text ?? '',
        textColor: options.textColor ?? 'dark',
        backgroundColor: options.backgroundColor ?? 'transparent',
        updatedAt: Date.now(),
      })
    );
  },
};
