import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  // Same default as src/config/env.ts, so `prisma generate` works without a .env file.
  datasource: {
    url: process.env.DATABASE_URL ?? 'postgresql://nigmaworks:nigmaworks@localhost:5433/nigmaworks',
  },
});
