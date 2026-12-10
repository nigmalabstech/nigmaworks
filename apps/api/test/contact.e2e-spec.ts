import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { ContactService } from '../src/contact/contact.service.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp, nextIp, resetDb, type FakeMail } from './helpers.js';

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  company: 'Analytical Engines',
  service: 'ai-video',
  message: 'We would like a short product video for our launch.',
};

describe('POST /api/v1/contact', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let mail: FakeMail;
  let ip: string;
  const settled = () => app.get(ContactService).settled();
  /** POST as this test's visitor (via the proxy header, as nginx sends it). */
  const post = (body: object) =>
    request(app.getHttpServer()).post('/api/v1/contact').set('X-Forwarded-For', ip).send(body);

  beforeAll(async () => {
    ({ app, prisma, mail } = await createTestApp({
      CONTACT_TO: 'team@example.com',
      TRUST_PROXY: '1',
    }));
  });

  beforeEach(async () => {
    await resetDb(prisma);
    ip = nextIp();
    mail.sent = [];
    mail.failWith = undefined;
  });

  afterAll(() => app.close());

  it('saves the message, emails the team and sends the sender a confirmation', async () => {
    const res = await post(valid).set('User-Agent', 'vitest').expect(202);
    expect(res.body).toEqual({ ok: true });
    await settled();

    const [saved] = await prisma.contactMessage.findMany();
    expect(saved).toMatchObject({
      name: valid.name,
      email: valid.email,
      service: 'ai-video',
      status: 'NEW',
      userAgent: 'vitest',
      emailError: null,
    });
    expect(saved!.emailedAt).toBeInstanceOf(Date);
    expect(saved!.ipHash).toMatch(/^[a-f0-9]{64}$/); // hashed, never the raw address

    expect(mail.sent).toHaveLength(2);
    const [toTeam, toSender] = mail.sent;
    expect(toTeam).toMatchObject({ to: 'team@example.com', replyTo: { address: valid.email } });
    expect(toTeam!.subject).toBe('New enquiry: Ada Lovelace (AI video creation)');
    expect(toTeam!.text).toContain(valid.message);
    expect(toSender!.to).toBe(valid.email);
    expect(toSender!.text).not.toContain(valid.message);
  });

  it('escapes HTML from visitors in the notification email', async () => {
    await post({
      ...valid,
      name: 'Eve <script>x</script>',
      message: '<img src=x onerror=alert(1)> hi there',
    }).expect(202);
    await settled();
    const html = String(mail.sent[0]!.html);
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('rejects invalid input with field errors and saves nothing', async () => {
    const res = await post({
      name: 'A',
      email: 'not-an-email',
      message: 'short',
      service: 'crypto',
    }).expect(400);
    expect(Object.keys(res.body.errors)).toEqual(
      expect.arrayContaining(['name', 'email', 'message', 'service']),
    );
    expect(await prisma.contactMessage.count()).toBe(0);
  });

  it('quietly drops honeypot submissions', async () => {
    await post({ ...valid, website: 'http://spam.example' }).expect(202); // looks like success to the bot
    expect(await prisma.contactMessage.count()).toBe(0);
    expect(mail.sent).toHaveLength(0);
  });

  it('keeps the message and records the error when email fails', async () => {
    mail.failWith = new Error('SMTP down');
    await post(valid).expect(202);
    await settled();
    const [saved] = await prisma.contactMessage.findMany();
    expect(saved).toMatchObject({ emailedAt: null, emailError: 'SMTP down' });
  });

  it('does not mark messages as emailed when SMTP is not configured', async () => {
    mail.enabled = false;
    await post(valid).expect(202);
    await settled();
    mail.enabled = true;
    const [saved] = await prisma.contactMessage.findMany();
    expect(saved).toMatchObject({ emailedAt: null, emailError: expect.stringMatching(/SMTP/) });
  });

  it('refuses oversized bodies', async () => {
    await post({ ...valid, message: 'x'.repeat(60_000) }).expect(413);
  });
});

describe('contact rate limit', () => {
  it('allows 5 messages per visitor per 15 minutes, then answers 429', async () => {
    const { app, prisma } = await createTestApp({ CONTACT_AUTOREPLY: 'false', TRUST_PROXY: '1' });
    await resetDb(prisma);
    const server = app.getHttpServer();
    const visitor = nextIp();
    const send = (from: string) =>
      request(server).post('/api/v1/contact').set('X-Forwarded-For', from).send(valid);
    for (let i = 0; i < 5; i++) await send(visitor).expect(202);
    await send(visitor).expect(429);
    // Someone else behind the same proxy is not blocked.
    await send(nextIp()).expect(202);
    // Reading content is not affected by the contact limit.
    await request(server).get('/api/v1/team').expect(200);
    await app.get(ContactService).settled();
    await app.close();
  });
});
