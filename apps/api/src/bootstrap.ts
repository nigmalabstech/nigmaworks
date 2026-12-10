import type { INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import type { Env } from './config/env.js';

/** Shared app setup, used by main.ts and by the e2e tests. */
export function configureApp(app: INestApplication, env: Env): INestApplication {
  app.setGlobalPrefix('api/v1');
  app.use(helmet());
  app.enableCors({ origin: env.CORS_ORIGINS, credentials: true });
  app.enableShutdownHooks();
  return app;
}
