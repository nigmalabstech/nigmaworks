import type { PrismaClient } from '../generated/prisma/client.js';
import { MIN_PASSWORD_LENGTH, hashPassword } from './passwords.js';

export interface AdminAccount {
  email: string;
  name: string;
  password: string;
}

/**
 * Creates an admin, or sets a new password for an existing one. Used by
 * `npm run admin:create`; there is deliberately no way to do this over HTTP.
 */
export async function upsertAdmin(prisma: PrismaClient, account: AdminAccount) {
  const email = account.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('That email address looks wrong.');
  if (account.password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  const passwordHash = await hashPassword(account.password);
  return prisma.adminUser.upsert({
    where: { email },
    create: { email, name: account.name.trim() || 'Admin', passwordHash },
    update: { passwordHash, ...(account.name.trim() && { name: account.name.trim() }) },
    select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
  });
}
