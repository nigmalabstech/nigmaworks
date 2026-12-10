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

Requires Node 22+, npm 10+ and PostgreSQL (Docker, or any local Postgres 16+).

```bash
npm install
cp apps/api/.env.example apps/api/.env
npm run db:up       # Postgres on localhost:5433 (dev + test databases)
npm run db:migrate  # create the tables
npm run db:seed     # team, services and settings (safe to re-run)
npm run dev:api     # API on http://localhost:3000/api/v1/health
npm run dev         # website on http://localhost:5173 (proxies /api to the API)
```

Using your own Postgres instead of Docker: create `nigmaworks` and `nigmaworks_test` databases
and point `DATABASE_URL` (and optionally `DATABASE_URL_TEST`) at them.

## API (Phase 3)

| Endpoint                      | Does                                                           |
| ----------------------------- | -------------------------------------------------------------- |
| `GET /api/v1/health`          | 200 when the API and database are up, 503 otherwise            |
| `GET /api/v1/team`            | Published team members, in order                               |
| `GET /api/v1/services`        | Published services; `?category=AI` or `DEVELOPMENT`            |
| `GET /api/v1/settings/public` | Fitstyle URL, contact email, phone, WhatsApp                   |
| `POST /api/v1/contact`        | Saves a message and emails the team (5 per 15 min per visitor) |

- Request bodies are validated with the zod schemas in `packages/shared`, the same ones the
  website uses.
- Contact messages are always saved first; email goes out in the background. If SMTP fails, the
  error is stored on the message for the admin inbox (Phase 5).
- Without `SMTP_HOST`, emails are logged instead of sent. Production refuses to start without
  SMTP settings and a real `IP_HASH_SALT`.
- Sender IPs are stored only as salted hashes.
- The e2e tests (`apps/api/test`) run against `nigmaworks_test` and empty it between tests.

## Admin (Phase 5)

The admin lives at `/admin`: an inbox for contact-form messages, and editors for the team, services and site settings (including the Fitstyle link). There is no public sign-up. Create or reset an admin account from the command line; it asks for the password twice and never shows it:

```bash
npm run admin:create -w @nigmaworks/api -- --email nigmalabstech@gmail.com
```

Passwords must be at least 12 characters. Sign-in is a secure, http-only cookie that lasts `SESSION_HOURS` (default 8); sign-in attempts are rate-limited. Uploaded photos are re-encoded to WebP (max 800 px) and stored in `UPLOAD_DIR`.

## Production

`npm run build` prerenders the home page to HTML (`apps/web/scripts/prerender.mjs`) with link-preview tags, structured data and a content security policy. Set `SITE_URL` (e.g. `SITE_URL=https://example.com`) for the sitemap and absolute preview links. `npm run preview -w @nigmaworks/web` serves the build the way production does.

Deployment (Docker: PostgreSQL, the API, and Caddy for HTTPS) is in [docs/DEPLOY.md](docs/DEPLOY.md).

## Scripts (run from the repo root)

| Command                             | Does                             |
| ----------------------------------- | -------------------------------- |
| `npm run lint` / `npm run format`   | ESLint / Prettier                |
| `npm run typecheck`                 | TypeScript across all workspaces |
| `npm test`                          | Vitest across all workspaces     |
| `npm run build`                     | Production builds                |
| `npm run db:up` / `npm run db:down` | Start / stop local PostgreSQL    |
| `npm run db:migrate`                | Apply / create migrations        |
| `npm run db:seed`                   | Load starting content            |

## Design system

- Tokens live in `apps/web/src/styles/index.css`. Semantic colours use `light-dark()`, so the site
  follows the device theme even before JavaScript loads.
- Visitors can override the theme (Match device / Light / Dark); the choice is saved in
  `localStorage` under `nw-theme`.
- `apps/web/src/styles/tokens.test.ts` fails if any text/background pair drops below WCAG AA.
- Browse every token at `/styleguide` while developing.
