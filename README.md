# Venomous Snake 🐍

A **text-based cyberpunk RPG** that teaches Python programming from scratch. Players explore a noir hacking world across 12 floors, solving 108 coding challenges that progress from `print("Hello, World!")` to advanced topics like decorators, generators, and file I/O.

## Features

- **Learn by doing** — every concept is introduced through hands-on challenges with instant feedback
- **Progressive curriculum** — 12 chapters covering variables, control flow, functions, data structures, OOP, and more
- **In-browser Python** — code runs in a real Python interpreter (Pyodide/WASM) directly in the browser
- **Story-driven** — NPCs, narrative dialog, and room exploration give context to each lesson
- **Offline-capable** — service worker caches assets for offline play (PWA)
- **Bilingual** — English and German localization

## Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| [Node.js](https://nodejs.org/) | ≥ 20 (22 recommended) |
| [pnpm](https://pnpm.io/) | ≥ 10 |

### Install & Run

```bash
# Install dependencies
pnpm install

# Start the development server (http://localhost:4200)
npm run dev
```

### Build for Production

```bash
npm run build
```

The build output is written to **`dist/`**. This directory contains a fully self-contained static site — no server-side runtime required.

## Deployment

### Shared Hosting / Any Static Server

Upload the **contents** of `dist/` to your web root (or any subdirectory). All asset paths are relative, so the game works from any URL path.

```
dist/
├── index.html          ← entry point
├── manifest.json       ← PWA manifest
├── sw.js               ← service worker
├── icons/
│   └── icon.svg
├── assets/
│   ├── index-*.js      ← application bundle
│   ├── index-*.css     ← styles
│   ├── vendor-*.js     ← third-party chunks
│   └── ...
└── *.gz / *.br         ← pre-compressed copies (optional)
```

> **Tip:** If your hosting supports it, configure the server to serve `.gz` or `.br` files for significantly smaller transfers. Otherwise, just delete those files — they are optional.

### GitHub Pages / Netlify / Vercel

No special configuration needed. Point the build output directory to `dist` and you're set. No server-side routing is required — the game is a single-page application with hash-based navigation.

### CI/CD

The repository includes two GitHub Actions workflows:

- **`.github/workflows/ci.yml`** — runs on every push/PR: installs, type-checks, lints, tests, and builds
- **`.github/workflows/deploy-manual.yml`** — manual deploy via SCP (requires `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KEY`, and `DEPLOY_PATH` secrets)

## Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build (all packages + game) |
| `npm run test` | Run all tests |
| `npm run lint` | Lint all packages |
| `npm run type-check` | TypeScript type checking |
| `npm run format` | Check formatting (Prettier) |
| `npm run format:fix` | Auto-fix formatting |

### Project Structure

```
venomous-snake/
├── apps/
│   └── game/                  # React app (Vite) — main entry point
├── packages/
│   ├── engine/                # Game engine: rooms, navigation, actions, NPC logic
│   ├── ui/                    # React components: StoryTerminal, HackingTerminal
│   ├── challenges/            # 108 challenge definitions (12 chapters)
│   ├── challenge-engine/      # ChallengeRunner: executes & validates student code
│   ├── python-runtime/        # Pyodide interpreter + MiniPythonEvaluator fallback
│   ├── narrative/             # Dialog engine & dialog trees
│   ├── i18n/                  # Internationalization (EN, DE)
│   ├── audio/                 # Audio manager
│   ├── save-system/           # Local save/load via localStorage
│   └── shared-types/          # TypeScript interfaces shared across packages
├── .github/workflows/         # CI and deploy workflows
├── nx.json                    # Nx workspace configuration
├── pnpm-workspace.yaml        # pnpm workspace definition
└── tsconfig.base.json         # Shared TypeScript config
```

### Tech Stack

- **Runtime:** React 19, TypeScript 7, Vite 8
- **Python execution:** [Pyodide](https://pyodide.org/) (CPython compiled to WASM)
- **Code editor:** [CodeMirror 6](https://codemirror.net/)
- **Monorepo:** [Nx](https://nx.dev/) + pnpm workspaces
- **i18n:** i18next + react-i18next
- **Testing:** Vitest
- **Linting:** Oxlint (type-aware, through oxlint-tsgolint) + Prettier

## License

- Code: [PolyForm Noncommercial License 1.0.0](LICENSE) (SPDX `PolyForm-Noncommercial-1.0.0`). Use, changes and sharing for noncommercial purposes are allowed, including use by schools and other educational institutions.
- Content (story, dialogue, challenge and lesson texts): [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- Commercial use of code and content is reserved to Peter Aufner (contact: https://prof.aufner.org).
- Contributions are accepted only with a written agreement that lets Peter Aufner license them commercially.
- Code licence PolyForm Noncommercial 1.0.0 since 2026-11-07 (Peter): only Peter may use it commercially; versions published before that date stay available under AGPL-3.0 to those who received them.
- Third-party components keep their own licences, among them [Pyodide](https://github.com/pyodide/pyodide) (MPL-2.0, bundled unmodified in `pyodide/`, with CPython under the PSF License; the build writes both licences, the source location and the notices of the bundled libraries (bzip2, zlib, SQLite, libffi, zstd, liblzma, expat, libmpdec, HACL* and others) to `pyodide/LICENSE.txt`; texts vendored in `apps/game/licenses/`) and CodeMirror, React and i18next (MIT).
