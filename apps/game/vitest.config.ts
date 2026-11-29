import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { vitestCachePath } from '../../vite.aliases';

export default defineConfig({
  test: {
    fsModuleCachePath: vitestCachePath(path.resolve(__dirname, '../..'), __dirname),
    globals: true,
    passWithNoTests: true,
    environment: 'jsdom',
  },
});
