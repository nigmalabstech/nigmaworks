import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

/** e2e tests run against their own database, never the development one. */
const TEST_DATABASE_URL =
  process.env.DATABASE_URL_TEST ??
  'postgresql://nigmaworks:nigmaworks@localhost:5433/nigmaworks_test';

// SWC emits decorator metadata, which Nest's dependency injection needs (esbuild does not).
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
    globalSetup: ['test/global-setup.ts'],
    env: { NODE_ENV: 'test', DATABASE_URL: TEST_DATABASE_URL },
    provide: { databaseUrl: TEST_DATABASE_URL },
    // e2e files share one database, so run them one at a time.
    fileParallelism: false,
  },
});
