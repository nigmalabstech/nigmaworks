import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { resolve } from 'node:path';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import type { Env } from './config/env.js';

/** Shared app setup, used by main.ts and by the e2e tests. */
export function configureApp(app: INestApplication, env: Env): INestApplication {
  const express = app as NestExpressApplication;
  // Behind nginx, trust the proxy's X-Forwarded-For so rate limits apply per visitor.
  if (env.TRUST_PROXY > 0) express.set('trust proxy', env.TRUST_PROXY);
  express.disable('x-powered-by');
  express.useBodyParser('json', { limit: '50kb' });
  app.setGlobalPrefix('api/v1');
  app.use(helmet());
  app.use(cookieParser());
  // Uploaded images have random, never-reused names, so browsers may cache them for good.
  express.useStaticAssets(resolve(env.UPLOAD_DIR), {
    prefix: '/uploads',
    maxAge: '365d',
    immutable: true,
    index: false,
  });
  app.enableCors({ origin: env.CORS_ORIGINS, credentials: true });
  app.enableShutdownHooks();
  return app;
}
