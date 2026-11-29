import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { vitestCachePath, workspaceAliases } from '../../vite.aliases';

export default defineConfig({
  resolve: { alias: workspaceAliases(path.resolve(__dirname, '../..')) },
  test: {
    fsModuleCachePath: vitestCachePath(path.resolve(__dirname, '../..'), __dirname),
    globals: true,
    passWithNoTests: true,
    environment: 'node',
  },
});
