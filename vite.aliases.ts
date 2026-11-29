import path from 'node:path';

const PACKAGES = [
  'engine',
  'ui',
  'python-runtime',
  'challenge-engine',
  'challenges',
  'narrative',
  'audio',
  'i18n',
  'save-system',
  'shared-types',
] as const;

/** Maps `@venomous-snake/<pkg>` to each package's TypeScript entry point. */
export function workspaceAliases(root: string): Record<string, string> {
  return Object.fromEntries(
    PACKAGES.map((pkg) => [
      `@venomous-snake/${pkg}`,
      path.resolve(root, `packages/${pkg}/src/index.ts`),
    ]),
  );
}

/**
 * Per-project directory for Vitest's on-disk module cache. Nx starts one
 * Vitest process per project; with the shared default, the first runs after a
 * lockfile change all delete `node_modules/.vitest-cache` at once and fail
 * with ENOTEMPTY.
 */
export function vitestCachePath(root: string, projectDir: string): string {
  return path.resolve(root, 'node_modules/.vitest-cache', path.relative(root, projectDir));
}
