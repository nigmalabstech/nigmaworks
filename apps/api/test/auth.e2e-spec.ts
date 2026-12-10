import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { upsertAdmin } from '../src/auth/admin-users.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp, nextIp, resetDb } from './helpers.js';

const ADMIN = { email: 'admin@example.com', name: 'Admin', password: 'correct horse battery' };

describe('admin sign-in', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let ip: string;
  const login = (body: object) =>
    request(app.getHttpServer()).post('/api/v1/auth/login').set('X-Forwarded-For', ip).send(body);

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp({ TRUST_PROXY: '1' }));
  });

  beforeEach(async () => {
    await resetDb(prisma);
    await upsertAdmin(prisma, ADMIN);
    ip = nextIp();
  });

  afterAll(() => app.close());

  it('signs in with a secure, http-only, same-site cookie and knows who you are', async () => {
    const res = await login({ email: 'Admin@Example.com ', password: ADMIN.password }).expect(200);
    expect(res.body).toMatchObject({ email: ADMIN.email, name: 'Admin' });
    expect(res.body).not.toHaveProperty('passwordHash');

    const cookie = res.headers['set-cookie']![0]!;
    expect(cookie).toMatch(/^nw_admin=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).toMatch(/Path=\/api/);

    const me = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', cookie)
      .expect(200);
    expect(me.body.email).toBe(ADMIN.email);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await login({ email: ADMIN.email, password: 'nope nope nope' }).expect(401);
    const unknown = await login({ email: 'who@example.com', password: 'whatever!!' }).expect(401);
    expect(wrong.body.message).toBe(unknown.body.message);
    expect(wrong.headers['set-cookie']).toBeUndefined();
  });

  it('rejects missing, forged and revoked sessions', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', 'nw_admin=forged.token.value')
      .expect(401);

    const res = await login({ email: ADMIN.email, password: ADMIN.password }).expect(200);
    const cookie = res.headers['set-cookie']![0]!;
    await prisma.adminUser.deleteMany();
    await request(app.getHttpServer()).get('/api/v1/auth/me').set('Cookie', cookie).expect(401);
  });

  it('signs out by clearing the cookie', async () => {
    const res = await request(app.getHttpServer()).post('/api/v1/auth/logout').expect(204);
    expect(res.headers['set-cookie']![0]).toMatch(/nw_admin=;.*Expires=Thu, 01 Jan 1970/);
  });

  it('allows 5 sign-in attempts per minute, then answers 429', async () => {
    for (let i = 0; i < 5; i++) await login({ email: ADMIN.email, password: 'wrong guess!' });
    await login({ email: ADMIN.email, password: ADMIN.password }).expect(429);
  });
});

describe('upsertAdmin', () => {
  it('refuses short passwords and resets existing accounts', async () => {
    const { app, prisma } = await createTestApp();
    await resetDb(prisma);
    await expect(upsertAdmin(prisma, { ...ADMIN, password: 'short' })).rejects.toThrow(/12/);
    const first = await upsertAdmin(prisma, ADMIN);
    const again = await upsertAdmin(prisma, { ...ADMIN, name: '', password: 'a different one!' });
    expect(again.id).toBe(first.id);
    expect(again.name).toBe('Admin');
    expect(await prisma.adminUser.count()).toBe(1);
    await app.close();
  });
});
