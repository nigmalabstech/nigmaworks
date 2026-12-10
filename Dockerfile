# syntax=docker/dockerfile:1
# Production images for the NigmaWorks website. Built by infra/docker-compose.prod.yml:
#   target "api" — the NestJS API (runs database migrations on start)
#   target "web" — Caddy serving the built site over HTTPS and proxying /api and /uploads

# ---- Install dependencies (cached until a package.json or the lockfile changes) ----
FROM node:24-alpine AS deps
WORKDIR /app
# No git hooks inside the image.
ENV HUSKY=0
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
# `prisma generate` runs on install and needs the schema.
COPY apps/api/prisma apps/api/prisma
COPY apps/api/prisma.config.ts apps/api/
RUN npm ci

# ---- Build everything ----
FROM deps AS build
COPY . .
# The live address, used for link previews, the canonical link and the sitemap.
ARG SITE_URL
RUN test -n "$SITE_URL" || (echo "Build arg SITE_URL is required, e.g. https://example.com" && exit 1)
RUN npm run build -w @nigmaworks/shared \
 && npm run build -w @nigmaworks/api \
 && SITE_URL="$SITE_URL" npm run build -w @nigmaworks/web

# ---- API ----
FROM node:24-alpine AS api
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared ./packages/shared
COPY --from=build /app/apps/api ./apps/api
# Uploaded photos live on a volume mounted here; the app runs as the unprivileged "node" user.
RUN mkdir -p /data/uploads && chown -R node:node /data
USER node
WORKDIR /app/apps/api
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s \
  CMD wget -qO- http://127.0.0.1:3000/api/v1/health >/dev/null || exit 1
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]

# ---- Website (static files + reverse proxy) ----
FROM caddy:2-alpine AS web
COPY infra/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/apps/web/dist /srv
