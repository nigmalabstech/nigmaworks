# NigmaWorks Company Website — Technical Implementation Plan

## Context

NigmaWorks is a 4-person Nigerian startup that needs a company website (brief: `~/Downloads/document_company_website.docx`). It must present the team, AI services, cross-platform development (with a Fitstyle app showcase) and a way to get in touch. Required stack: **React + TypeScript** frontend, **NestJS + PostgreSQL** backend. It must follow modern HCI practice and switch between dark and light themes based on the device setting.

Decisions confirmed with the user:

- Backend = **contact form API plus a small admin** (read messages; edit team, services and site settings without code changes).
- Fitstyle section art = **vector illustration** of a woman holding a phone that shows the Fitstyle screenshot.
- Hosting = **Whogohost**.
- Fitstyle URL comes later (it goes in settings). **Show the phone number** (09169092924) and a WhatsApp link next to the email.

The working directory `/Users/adaragladness/Documents/NigmaWorksWebsite` is empty, so this is a new build.

---

## 1. Brand & design system

**Colours** (logo hexes taken from the SVG embedded in the brief; poster values sampled by eye):

| Token         | Hex        | Source / use                                           |
| ------------- | ---------- | ------------------------------------------------------ |
| `indigo-900`  | `#232770`  | logo dark piece: primary text (light), surfaces (dark) |
| `indigo-600`  | `#3F45B0`  | logo: primary brand / buttons                          |
| `indigo-400`  | `#6B73DC`  | logo: accents, links on dark                           |
| `indigo-50`   | `#E7E9FA`  | logo: tinted surfaces (light)                          |
| `amber-500`   | `#FFB000`  | logo puzzle piece: highlight / CTA on dark             |
| `sky-200`     | ~`#B6ECFB` | poster gradient top                                    |
| `night-950`   | ~`#12153F` | poster gradient bottom: dark-mode background           |
| `sun-300`     | ~`#F3DC78` | poster headline yellow                                 |
| `mint-400`    | ~`#6CC58E` | poster shape                                           |
| `peach-300`   | ~`#F8A97E` | poster shape                                           |
| `magenta-600` | ~`#D1005A` | poster CTA box: secondary CTA                          |

- **Contrast rule:** yellow and amber fail AA on white. Use them only on indigo or dark surfaces, or as fills that carry no text. Check every text/background pair against WCAG 2.2 AA (4.5:1 for body text, 3:1 for large text and UI).
- **Type:** a rounded geometric display face to echo the logo and poster (e.g. _Lexend_ or _Outfit_) for headings, _Inter_ for body text. Self-host through `@fontsource` (no Google Fonts request; faster in Nigeria).
- **Motif:** the poster's geometric shapes (square, circle, quarter-circle, triangle) and the puzzle piece, redrawn as SVG components and reused across sections.
- **Taglines from the poster:** "We build what your brand needs", "You ask. We build.", "Software innovation services for brands, content creators and businesses."

**Theming:** semantic CSS custom properties (`--bg`, `--surface`, `--text`, `--muted`, `--primary`, `--accent`, `--border`) are defined under `:root` (light) and `@media (prefers-color-scheme: dark)`. By default the site follows the device, as the brief requires. A header toggle (System / Light / Dark, saved in `localStorage`, applied through `data-theme` on `<html>` by an inline script before first paint, so there is no flash) gives the user control (Nielsen: user control and freedom). Logo variants: the full-colour logo on light; on dark, the "NIGMA" wordmark is recoloured to `#E7E9FA`.

**Design references to study before building:** Dribbble/Awwwards searches for "software agency landing page", "AI services landing", "team section cards" and "dark mode agency". Keep only patterns that serve the content (bento service grid, sticky nav with scroll-spy, card-based team grid).

---

## 2. Repository structure (npm workspaces monorepo)

```
NigmaWorksWebsite/
├─ apps/
│  ├─ web/            # Vite + React 19 + TS (public site + /admin)
│  └─ api/            # NestJS 11 + Prisma + PostgreSQL
├─ packages/
│  └─ shared/         # zod schemas + TS types shared by web & api (contact payload, Team, Service, Settings)
├─ infra/
│  ├─ docker-compose.prod.yml   # postgres, api, caddy (web build + HTTPS)
│  └─ Caddyfile
├─ .github/workflows/ci.yml  # lint, typecheck, test, build
├─ .editorconfig  .prettierrc  eslint.config.js  tsconfig.base.json
└─ README.md
```

Tooling: ESLint (typescript-eslint, react-hooks, jsx-a11y), Prettier, Husky + lint-staged, Conventional Commits.

---

## 3. Frontend (`apps/web`)

**Stack:** Vite, React Router, Tailwind CSS v4 (tokens mapped to the CSS variables above), TanStack Query (API data), React Hook Form + zod (forms, shared schema), a small IntersectionObserver + CSS `Reveal` component for subtle reveal animations (turned off under `prefers-reduced-motion`; chosen over Framer Motion to keep the bundle small), lucide-react icons.

**Routes**

- `/`: one-page site with anchored sections (below).
- `/admin/login` and `/admin/*`: lazy-loaded admin chunk, so it adds nothing to the public bundle.
- `*`: a friendly 404 page.

**Public page sections (in order)**

1. **Header**: sticky; logo; anchor nav (Services, Fitstyle, Team, Contact) with scroll-spy highlight; theme toggle; "Start a project" CTA. A full-screen menu on mobile with focus trap and Esc to close. A skip-to-content link comes first.
2. **Hero**: "We build what your brand needs" with "brand needs" in sun yellow, the sub-tagline, primary CTA (Contact) and secondary CTA (Our services). Animated SVG composition of the poster shapes. Sky-to-indigo gradient in light mode, night gradient in dark mode.
3. **AI Services**: two large cards:
   - _AI Video Creation_ (businesses and individuals): marketing videos, VLM training data, entertainment.
   - _AI Model Training_ (AI startups and individuals): computer vision, LLMs, text classifiers.
     Each card has an icon, a short description, tag chips and an "Enquire" button that opens Contact with the service already selected.
4. **Web, Mobile & Desktop Development**: headline on innovative cross-platform solutions for individuals and businesses; three platform tiles (Web / Mobile / Desktop) plus a short "how we work" strip (Discover → Design → Build → Launch).
5. **Fitstyle showcase**: a split layout. One side holds a vector illustration of a woman holding a phone in front of her. The phone screen is an `<img>` of the Fitstyle screenshot, clipped to the screen shape, so the screenshot can be swapped without redrawing the art. Fashion graphics float around it (hanger, sunglasses, tag, sparkle shapes, chips echoing the app's "Streetwear / Vintage / Y2K" filters). The illustration is built as layered SVG components in `components/illustrations/FitstyleHero.tsx`, with the person drawn in brand colours plus Fitstyle orange (`#FF5A1F`-ish, from the screenshot). The other side has copy and a **"Visit Fitstyle"** button (URL from Settings API; hidden while it is empty; `target=_blank rel=noopener`).
6. **Meet the Team**: four cards (photo, name, role, optional short bio and links):
   - Akinkuotu Oluwatobiloba Daniel: Founder & CEO (photo from the brief)
   - Adara Gladness Ademide: Co-founder & CTO (photo from the brief)
   - Akinkuotu Bright Toluwase: Software Engineer (no photo, so an initials avatar on a brand-gradient tile)
   - Obiyan Testimony Osamuladiame: CFO (no photo, so an initials avatar)
     Data comes from the API; the seed values are bundled as a fallback.
7. **Contact Us**: a form (name, email, optional company, service of interest select, message, hidden honeypot field). Beside it: the email `nigmalabstech@gmail.com` (mailto plus copy-to-clipboard button), the phone `0916 909 2924` (`tel:+2349169092924`) and WhatsApp (`https://wa.me/2349169092924`). Inline validation on blur, a clear error summary, a disabled button with spinner while sending, a success state that confirms what happens next, and a fallback that reads "or email us directly" if the API fails.
8. **Footer**: logo, "You ask. We build.", nav links, contact details, © year, Nigeria.

**Suggested component layout:** `src/components/{layout,sections,ui,illustrations}`, `src/features/admin/*`, `src/lib/{api.ts,queryClient.ts,theme.ts}`, `src/content/fallback.ts`.

**Admin UI (`/admin`)**

- Login (email + password).
- **Inbox**: list of messages with filter (new / read / archived), detail view, mark read, archive, reply via mailto.
- **Team**: create, edit, reorder and delete members; photo upload with crop preview.
- **Services**: CRUD for service cards.
- **Settings**: Fitstyle URL, contact email, phone, WhatsApp, social links.

**Assets** (extracted from the docx; `word/media/`): `image1.png` and `image2.svg` (logo mark), `image3.png` and `image4.svg` (full logo), `image5.jpeg` (CEO photo, 419×487), `image6.jpg` (CTO photo, 297×359), `image7.png` (Fitstyle screenshot), `image8.jpeg` (poster, reference only). Copy them to `apps/web/src/assets/` and use the SVGs for the logo. Convert photos to AVIF/WebP with `vite-imagetools` and responsive `srcset`. The team photos are small, so show them at ≤ 200 px.

**SEO & performance:** prerender `/` at build time (`vite-plugin-prerender` or `vite-react-ssg`) so crawlers and slow connections get HTML immediately. Add a title, description, Open Graph and Twitter cards (OG image built from the logo and tagline), JSON-LD `Organization` with `ContactPoint`, `sitemap.xml`, `robots.txt` and a favicon set from the puzzle mark. Budgets: Lighthouse ≥ 90 in all categories on mobile, LCP < 2.5 s on simulated 4G, initial JS < 150 KB gzipped.

**HCI / accessibility checklist** (acceptance criteria)

- Semantic landmarks, one `h1`, logical heading order, alt text on all images (the illustration gets a descriptive alt).
- Everything works by keyboard; visible `:focus-visible` rings in the brand colour; tap targets ≥ 44 px.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`; no information conveyed by colour alone.
- Form follows WCAG 2.2 (labels, `aria-describedby` errors, `aria-live` status, no placeholder-only labels).
- Responsive at 360 / 768 / 1024 / 1440 px; mobile-first.
- Consistent CTA wording; visible system status (loading, success, error); error prevention (validation before submit).

---

## 4. Backend (`apps/api`)

**Stack:** NestJS 11, Prisma ORM, PostgreSQL 16, `@nestjs/config` (env validated with zod), `@nestjs/throttler`, `helmet`, `cookie-parser`, `class-validator` (or `nestjs-zod` reusing `packages/shared` schemas), `argon2`, `@nestjs/jwt`, `nodemailer` (SMTP), `multer` + `sharp` for uploads, `@nestjs/swagger` (dev only), `nestjs-pino` logging.

**Prisma models**

- `AdminUser` (id, email unique, passwordHash, name, createdAt)
- `ContactMessage` (id, name, email, company?, service?, message, status enum NEW/READ/ARCHIVED, ip hash, userAgent, createdAt)
- `TeamMember` (id, fullName, role, bio?, photoUrl?, linkedinUrl?, order, isPublished)
- `Service` (id, category enum AI/DEVELOPMENT, title, summary, tags string[], icon, order, isPublished)
- `SiteSetting` (key unique, value): fitstyleUrl, contactEmail, phone, whatsapp, socials

**Modules & endpoints** (prefix `/api/v1`)

| Module     | Public                                                                                                                                              | Admin (JWT guard)                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `contact`  | `POST /contact` (throttled 5 per 15 min per IP; honeypot check; saves message, emails `nigmalabstech@gmail.com`, sends an auto-reply to the sender) | `GET /admin/messages`, `PATCH /admin/messages/:id`, `DELETE /admin/messages/:id` |
| `team`     | `GET /team`                                                                                                                                         | `POST/PATCH/DELETE /admin/team`, `PATCH /admin/team/reorder`                     |
| `services` | `GET /services`                                                                                                                                     | CRUD `/admin/services`                                                           |
| `settings` | `GET /settings/public`                                                                                                                              | `PUT /admin/settings`                                                            |
| `uploads`  | static `/uploads/*`                                                                                                                                 | `POST /admin/uploads` (image only, ≤ 3 MB, re-encoded to WebP with sharp)        |
| `auth`     | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`                                                                                             | issues a JWT in an `httpOnly; Secure; SameSite=Strict` cookie; login throttled   |
| `health`   | `GET /health`                                                                                                                                       | n/a                                                                              |

**Security:** CORS restricted to the site origin, Helmet with a CSP, a global validation pipe (whitelist, forbidNonWhitelisted), output escaping in email templates, no stack traces in production, secrets only in env. The first admin is created by a CLI seed script, not a public signup. The seed (`prisma/seed.ts`) also loads the 4 team members, the services and the default settings.

**Email:** SMTP credentials in env. Use a Whogohost mailbox on the company domain (better deliverability, with SPF/DKIM) or a Gmail app password for `nigmalabstech@gmail.com`. If the send fails, the message is still saved; the error is logged and visible in the admin.

---

## 5. Deployment on Whogohost

Recommended: a **Whogohost VPS** (Ubuntu 24.04), because NestJS needs a long-running Node process and PostgreSQL.

- Docker Compose: `postgres` (named volume), `api` (Node 24 alpine, runs `prisma migrate deploy` on start), and `web` (serves the `apps/web` build, proxies `/api` and `/uploads` to the api).
- _Built:_ Caddy instead of nginx + certbot: it obtains and renews Let's Encrypt certificates itself, so there is no certbot cron to maintain. HTTP→HTTPS redirect; zstd/gzip; long cache headers for hashed assets. Full steps in `docs/DEPLOY.md`.
- Domain DNS managed in Whogohost; SPF/DKIM/DMARC records for email.
- Nightly `pg_dump` cron job, plus backups of the uploads volume (keep 7 days, copied off-box).
- CI (GitHub Actions) runs lint, typecheck, tests and build. Deploys by SSH: pull, `docker compose up -d --build`.
- _Fallback if only shared cPanel hosting is bought:_ confirm with Whogohost that the plan offers "Setup Node.js App" and PostgreSQL. If it does not, the VPS is required. Check this before buying.

Environments: local (Docker Postgres + Vite dev proxy to the api), then production. `.env.example` files in both apps.

---

## 6. Delivery phases

1. **Foundation** (setup): monorepo, tooling, CI, design tokens, theme system, fonts, assets imported, `packages/shared` schemas.
2. **Public UI with static content**: all sections built from `content/fallback.ts`, responsive, a11y pass, Fitstyle illustration, hero shapes.
3. **API core**: Prisma schema and migrations, seed, public endpoints (team, services, settings, contact plus email), throttling and security.
4. **Integration**: web fetches from the API with fallback content; contact form wired up end to end.
5. **Admin**: auth, inbox, team/services/settings CRUD, uploads.
6. **Polish & launch**: SEO/prerender, Lighthouse and axe audits, cross-browser and device testing (incl. low-end Android), deploy to Whogohost, DNS/TLS/email records, backups.

---

## 7. Verification

- **Unit/component:** Vitest + React Testing Library (theme hook, form validation, section rendering with fallback data, initials avatar).
- **API:** Jest unit tests for services; supertest e2e against a throwaway Postgres (contact happy path, validation errors, honeypot, throttling, auth guard on admin routes).
- **E2E:** Playwright run against `docker compose up`: submit the contact form and see the message in the admin inbox; check `colorScheme: 'dark'` vs `'light'` emulation renders the correct theme; check the theme toggle persists; check mobile viewport nav; run `@axe-core/playwright` with zero serious violations on `/` and `/admin`.
- **Manual:** Lighthouse mobile ≥ 90; keyboard-only walkthrough; VoiceOver pass; real email arrives at nigmalabstech@gmail.com along with the auto-reply; the Visit Fitstyle button hides and shows as the setting changes.

## 8. Open items (needed from the team)

- Fitstyle URL; photos for Bright and Testimony (initials avatars until then); short bios and LinkedIn links.
- Domain name; Whogohost plan type (VPS vs shared); SMTP mailbox credentials.
- Final role titles and service copy sign-off.
