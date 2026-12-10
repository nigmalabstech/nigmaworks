import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { serviceSeed, settingsDefaults, teamSeed } from '../src/content/defaults.js';

/**
 * Loads the starting team, services and settings. Safe to run again: it only creates rows
 * that are missing, so edits made later in the admin are never overwritten.
 */
async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  try {
    for (const m of teamSeed) {
      await prisma.teamMember.upsert({ where: { id: m.id }, create: m, update: {} });
    }
    for (const s of serviceSeed) {
      await prisma.service.upsert({ where: { id: s.id }, create: s, update: {} });
    }
    for (const [key, value] of Object.entries(settingsDefaults)) {
      await prisma.siteSetting.upsert({ where: { key }, create: { key, value }, update: {} });
    }
    console.log(
      `Seed done: ${teamSeed.length} team members, ${serviceSeed.length} services, ${Object.keys(settingsDefaults).length} settings.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
