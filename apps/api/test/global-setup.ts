import { execSync } from 'node:child_process';
import type { TestProject } from 'vitest/node';

/** Brings the test database schema up to date once before the run. */
export default function setup(project: TestProject) {
  const url = project.config.provide.databaseUrl as string;
  try {
    execSync('npx prisma migrate deploy', {
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'pipe',
    });
  } catch (err) {
    const out = (err as { stderr?: Buffer }).stderr?.toString() ?? String(err);
    throw new Error(
      `Could not prepare the test database at ${url.replace(/:[^:@/]+@/, ':***@')}.\n` +
        'Start Postgres (npm run db:up) or set DATABASE_URL_TEST.\n' +
        out,
    );
  }
}
