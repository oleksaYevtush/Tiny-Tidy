import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { devvit } from '@devvit/start/vite';

export default defineConfig(({ command }) => {
  if (command === 'build') {
    return {
      plugins: [react(), tailwind(), devvit()],
    };
  }

  return {
    root: path.resolve(import.meta.dirname, 'src/client'),
    publicDir: path.resolve(import.meta.dirname, 'public'),
    plugins: [react(), tailwind()],
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
      hmr: false,
    },
  };
});
