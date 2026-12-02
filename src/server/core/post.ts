import { reddit } from '@devvit/web/server';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: 'Tiny Tidy: Pack & Go — Daily Packing Puzzle',
  });
};
