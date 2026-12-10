import 'dotenv/config';
import { stdin, stdout } from 'node:process';
import { parseArgs } from 'node:util';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { upsertAdmin } from '../src/auth/admin-users.js';
import { MIN_PASSWORD_LENGTH } from '../src/auth/passwords.js';

/**
 * Create an admin account, or reset its password:
 *   npm run admin:create -w @nigmaworks/api -- --email you@example.com [--name "Your Name"]
 * The password is typed at a hidden prompt, so it never appears on screen or in shell history.
 */
const { values } = parseArgs({
  options: { email: { type: 'string' }, name: { type: 'string', default: '' } },
});

if (!values.email) {
  console.error('Usage: npm run admin:create -w @nigmaworks/api -- --email you@example.com');
  process.exit(1);
}
if (!stdin.isTTY) {
  console.error('Run this in a terminal: the password is typed at a hidden prompt.');
  process.exit(1);
}

/**
 * Read one line from the terminal. With `hidden`, the terminal's own echo is switched off,
 * so nothing typed appears on screen.
 */
function ask(question: string, { hidden = false } = {}): Promise<string> {
  return new Promise((resolve) => {
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    let answer = '';
    const finish = () => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
    };
    const onData = (chunk: Buffer) => {
      for (const ch of chunk.toString('utf8')) {
        if (ch === '\r' || ch === '\n') {
          finish();
          return resolve(answer);
        }
        if (ch === '\u0003') {
          finish();
          console.log('Cancelled. Nothing changed.');
          process.exit(130);
        }
        if (ch === '\u007f' || ch === '\b') {
          if (answer && !hidden) stdout.write('\b \b');
          answer = answer.slice(0, -1);
          continue;
        }
        if (ch < ' ') continue;
        answer += ch;
        if (!hidden) stdout.write(ch);
      }
    };
    stdin.on('data', onData);
  });
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

try {
  const email = values.email.trim().toLowerCase();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    const ok = await ask(`${email} already exists. Set a new password? (y/N) `);
    if (!/^y(es)?$/i.test(ok.trim())) {
      console.log('Nothing changed.');
      process.exit(0);
    }
  }
  // Re-ask straight away on a short or mismatched password, up to three times.
  let password = '';
  for (let attempt = 1; ; attempt++) {
    const first = await ask(`Password (at least ${MIN_PASSWORD_LENGTH} characters): `, {
      hidden: true,
    });
    if (first.length < MIN_PASSWORD_LENGTH) {
      console.log(`That was ${first.length} characters. Use at least ${MIN_PASSWORD_LENGTH}.`);
    } else if ((await ask('Type it again: ', { hidden: true })) !== first) {
      console.log('The two passwords did not match.');
    } else {
      password = first;
      break;
    }
    if (attempt === 3) throw new Error('Nothing changed. Run the command again when ready.');
  }

  const admin = await upsertAdmin(prisma, { email, name: values.name, password });
  console.log(existing ? `Password updated for ${admin.email}.` : `Admin created: ${admin.email}.`);
  console.log('Sign in at /admin on the website.');
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
