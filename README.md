# NigmaWorks Website

Company website for NigmaWorks: a React + TypeScript frontend and a NestJS + PostgreSQL backend.
The full plan is in [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md).

## Structure

| Path              | What it is                                                    |
| ----------------- | ------------------------------------------------------------- |
| `apps/web`        | Vite + React site (public pages, later `/admin`)              |
| `apps/api`        | NestJS API (`/api/v1`)                                        |
| `packages/shared` | zod schemas and types used by both apps                       |
| `infra`           | Docker Compose files                                          |
| `docs/brand`      | Brand references (logo PNG, poster) — not shipped in the site |

## Getting started

Requires Node 22+ and npm 10+. Docker is needed from Phase 3 (database).

```bash
npm install
npm run dev        # website on http://localhost:5173
npm run dev:api    # API on http://localhost:3000/api/v1/health
```

Copy `apps/api/.env.example` to `apps/api/.env` before running the API outside defaults.

## Scripts (run from the repo root)

| Command                             | Does                             |
| ----------------------------------- | -------------------------------- |
| `npm run lint` / `npm run format`   | ESLint / Prettier                |
| `npm run typecheck`                 | TypeScript across all workspaces |
| `npm test`                          | Vitest across all workspaces     |
| `npm run build`                     | Production builds                |
| `npm run db:up` / `npm run db:down` | Start / stop local PostgreSQL    |

## Design system

- Tokens live in `apps/web/src/styles/index.css`. Semantic colours use `light-dark()`, so the site
  follows the device theme even before JavaScript loads.
- Visitors can override the theme (Match device / Light / Dark); the choice is saved in
  `localStorage` under `nw-theme`.
- `apps/web/src/styles/tokens.test.ts` fails if any text/background pair drops below WCAG AA.
- Browse every token at `/styleguide` while developing.
