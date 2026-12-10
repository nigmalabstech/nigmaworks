import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { SendMailOptions } from 'nodemailer';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';
import { ENV, loadEnv } from '../src/config/env.js';
import { MailService } from '../src/contact/mail.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

/** Records emails instead of sending them; set `failWith` to simulate an SMTP outage. */
export class FakeMail {
  sent: SendMailOptions[] = [];
  failWith?: Error;
  enabled = true;

  async send(options: SendMailOptions) {
    if (this.failWith) throw this.failWith;
    this.sent.push(options);
  }
}

export async function createTestApp(envOverrides: NodeJS.ProcessEnv = {}) {
  const mail = new FakeMail();
  const env = loadEnv({ ...process.env, ...envOverrides });
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(ENV)
    .useValue(env)
    .overrideProvider(MailService)
    .useValue(mail)
    .compile();
  const app: INestApplication = configureApp(
    moduleRef.createNestApplication({ bodyParser: false, logger: false }),
    env,
  );
  await app.init();
  return { app, mail, prisma: app.get(PrismaService) };
}

let ipCounter = 0;
/** A fresh visitor address, so one test's traffic can't trip the next test's rate limit. */
export function nextIp() {
  ipCounter += 1;
  return `203.0.113.${ipCounter % 250}`;
}

/** Empties every table between tests. */
export async function resetDb(prisma: PrismaService) {
  await prisma.$executeRawUnsafe(
    'TRUNCATE "ContactMessage", "TeamMember", "Service", "SiteSetting", "AdminUser" CASCADE',
  );
}
