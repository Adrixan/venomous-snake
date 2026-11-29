# To-do (proposals for Peter)

## 2026-11-15 web-modernize run (both proposals done 2026-11-15 on Peter's decision, branch `feat/interactive-input`)
- Proposal: the free-mode Python terminal (`FreeModeTerminal` in `packages/ui/src/terminal/HackingTerminal.tsx`) calls `interpreter.execute` without `interactive: true`, so `input()` there raises `EOFError` and the stdin field in `OutputPanel` never appears; challenge mode runs interactive but subscribes no `onInputRequest`, so it never shows the field either. Passing `interactive: true` (and `echoPrompts: true`, as challenge mode does) in free mode would enable interactive `input()`. Behaviour change, so not applied by the modernization run.
- Proposal (minor, from guide `ime-safe-enter-submit`): the stdin field submits only through Enter; the guide wants an explicit submit button as well, and the field has only an `aria-label`, no visible `<label>`.

## 2026-11-15 D52: Pyodide upstream report (decided by Peter: agent drafts, Peter posts)
- Done: draft in `docs/upstream-pyodide-issue.md`. Needs Peter: post it via https://github.com/pyodide/pyodide/security/advisories/new (Pyodide's policy rules out public issues for vulnerabilities). Do not redraft; the item is closed for agents.
- After a Pyodide release with SQLite >= 3.50.2 and bzip2 1.0.8: bump `pyodide` in `packages/python-runtime`, bump the service worker `CACHE_VERSION`, then move the Android `web/` pin.

## 2026-11-15 Open items from the retired list
- Done: `pyodide/LICENSE.txt`, German manifest and meta description, lazy-loaded inactive language, visible title screen switcher (see handoff). Release handed to Code: lernspiele.aufner.org.
- Done on Peter's decision: full third-party notices in `pyodide/LICENSE.txt`.

## 2026-11-29 Follow-ups of the TypeScript 7 and Oxlint upgrade (separate changes, merged in `03c9022`)
- Done 2026-11-29 (`chore/oxlint-type-aware`): type-aware Oxlint. `oxlint-tsgolint` ^7.0.2009, the 23 supported rules of typescript-eslint `recommended-type-checked` at error, `--type-aware` in all 12 Nx lint targets and lint-staged, lint inputs gain `^default`. Findings: 53 (40 in the untyped `apps/game/public/sw.js`, so `*.js`/`*.mjs`/`*.cjs` turn the type-aware rules off, as typescript-eslint `disable-type-checked` does; 13 fixed in TypeScript). Planted violations fail `audio:lint`.
- Nx and TypeScript 7: Nx 24.1.0 still declares `typescript ^5.8 || ^6`; the library builds run native `tsc` through `nx:run-commands`, `game:build` uses `skipTypeCheck` plus `dependsOn: type-check`, and `@nx/enforce-module-boundaries` is gone (Peter accepted this workaround 2026-11-29). Watch Nx releases; once one supports TypeScript 7, check whether `@nx/js:tsc`, the `@nx/vite` type check and `enforce-module-boundaries` can return, and drop the transitive `@nx/eslint` (ESLint 10, TypeScript 6.0.3) if Nx no longer pulls it.
- Done 2026-11-29 (`fix/vitest-cache-per-project`): the test race. Cause: Vitest 5's `fsModuleCache` (default on) clears its directory when the lockfile hash changes; all Nx projects shared `node_modules/.vitest-cache`, so parallel first runs after a lockfile change deleted it at once (ENOTEMPTY; also the 2026-11-01 failure, right after an override install). Each vitest config now sets `fsModuleCachePath: vitestCachePath(...)` (`vite.aliases.ts`), one directory per project. With a stale hash planted: 2/3 parallel runs failed before, 0/3 after.
