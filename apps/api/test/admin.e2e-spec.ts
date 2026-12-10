import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import sharp from 'sharp';
import request from 'supertest';
import { upsertAdmin } from '../src/auth/admin-users.js';
import { serviceSeed, teamSeed } from '../src/content/defaults.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp, nextIp, resetDb, type FakeMail } from './helpers.js';

describe('admin API', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let mail: FakeMail;
  let cookie: string;
  let uploadDir: string;

  /** Signed-in request; `send` adds the X-NW-Admin header that changes require. */
  const api = {
    get: (path: string) =>
      request(app.getHttpServer()).get(`/api/v1/admin${path}`).set('Cookie', cookie),
    send: (method: 'post' | 'patch' | 'put' | 'delete', path: string) => {
      const agent = request(app.getHttpServer());
      return agent[method](`/api/v1/admin${path}`).set('Cookie', cookie).set('X-NW-Admin', '1');
    },
  };

  beforeAll(async () => {
    uploadDir = await mkdtemp(join(tmpdir(), 'nw-uploads-'));
    ({ app, prisma, mail } = await createTestApp({ UPLOAD_DIR: uploadDir, TRUST_PROXY: '1' }));
  });

  beforeEach(async () => {
    await resetDb(prisma);
    await prisma.teamMember.createMany({ data: teamSeed });
    await prisma.service.createMany({ data: serviceSeed });
    const account = {
      email: 'admin@example.com',
      name: 'Admin',
      password: 'correct horse battery',
    };
    await upsertAdmin(prisma, account);
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('X-Forwarded-For', nextIp())
      .send(account);
    cookie = res.headers['set-cookie']![0]!.split(';')[0]!;
    mail.sent = [];
    mail.failWith = undefined;
  });

  afterAll(async () => {
    await app.close();
    await rm(uploadDir, { recursive: true, force: true });
  });

  describe('protection', () => {
    it('refuses every admin route without a session', async () => {
      for (const path of ['/messages', '/team', '/services', '/settings']) {
        await request(app.getHttpServer()).get(`/api/v1/admin${path}`).expect(401);
      }
    });

    it('refuses changes without the admin header (cross-site protection)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/admin/team')
        .set('Cookie', cookie)
        .send({ fullName: 'Sneaky Person', role: 'Nobody' })
        .expect(403);
      expect(await prisma.teamMember.count()).toBe(teamSeed.length);
    });
  });

  describe('inbox', () => {
    async function seedMessages() {
      await prisma.contactMessage.createMany({
        data: [
          { id: 'm1', name: 'New One', email: 'a@example.com', message: 'Hello there one' },
          {
            id: 'm2',
            name: 'Read One',
            email: 'b@example.com',
            message: 'Hello there two',
            status: 'READ',
          },
          {
            id: 'm3',
            name: 'Old One',
            email: 'c@example.com',
            message: 'Hello there three',
            status: 'ARCHIVED',
            emailError: 'SMTP down',
          },
        ],
      });
    }

    it('lists the inbox (new and read) with counts, and archived separately', async () => {
      await seedMessages();
      const inbox = await api.get('/messages').expect(200);
      expect(inbox.body.items.map((m: { id: string }) => m.id).sort()).toEqual(['m1', 'm2']);
      expect(inbox.body.counts).toEqual({ NEW: 1, READ: 1, ARCHIVED: 1 });
      const archived = await api.get('/messages?filter=archived').expect(200);
      expect(archived.body.items[0]).toMatchObject({ id: 'm3', emailError: 'SMTP down' });
    });

    it('marks read, archives and deletes', async () => {
      await seedMessages();
      await api.send('patch', '/messages/m1').send({ status: 'READ' }).expect(200);
      await api.send('patch', '/messages/m1').send({ status: 'ARCHIVED' }).expect(200);
      await api.send('patch', '/messages/m1').send({ status: 'SPAM' }).expect(400);
      expect((await prisma.contactMessage.findUnique({ where: { id: 'm1' } }))!.status).toBe(
        'ARCHIVED',
      );
      await api.send('delete', '/messages/m1').expect(204);
      await api.send('delete', '/messages/m1').expect(404);
    });

    it('resends a failed notification email and records success', async () => {
      await seedMessages();
      const res = await api.send('post', '/messages/m3/resend').expect(201);
      expect(res.body).toMatchObject({ emailError: null });
      expect(res.body.emailedAt).not.toBeNull();
      expect(mail.sent).toHaveLength(1);
    });
  });

  describe('team', () => {
    it('lists drafts too, creates at the end and validates', async () => {
      await prisma.teamMember.update({ where: { id: 'bright' }, data: { isPublished: false } });
      const list = await api.get('/team').expect(200);
      expect(list.body).toHaveLength(4);
      expect(list.body.find((m: { id: string }) => m.id === 'bright').isPublished).toBe(false);

      const created = await api
        .send('post', '/team')
        .send({ fullName: 'New Person', role: 'Designer', linkedinUrl: '' })
        .expect(201);
      expect(created.body).toMatchObject({ order: 4, isPublished: true, linkedinUrl: null });

      const bad = await api
        .send('post', '/team')
        .send({ fullName: 'X', role: 'Designer', photoUrl: 'javascript:alert(1)' })
        .expect(400);
      expect(Object.keys(bad.body.errors)).toEqual(
        expect.arrayContaining(['fullName', 'photoUrl']),
      );
    });

    it('edits (clearing empty fields), reorders and deletes', async () => {
      await prisma.teamMember.update({ where: { id: 'adara' }, data: { bio: 'Old bio' } });
      const edited = await api
        .send('patch', '/team/adara')
        .send({ fullName: 'Adara Gladness Ademide', role: 'CTO', bio: '' })
        .expect(200);
      expect(edited.body).toMatchObject({ role: 'CTO', bio: null });

      const order = ['testimony', 'bright', 'adara', 'oluwatobiloba'];
      const reordered = await api.send('put', '/team/order').send({ ids: order }).expect(200);
      expect(reordered.body.map((m: { id: string }) => m.id)).toEqual(order);
      await api
        .send('put', '/team/order')
        .send({ ids: ['adara'] })
        .expect(400);

      await api.send('delete', '/team/bright').expect(204);
      await api
        .send('patch', '/team/bright')
        .send({ fullName: 'Ghost', role: 'Ghost' })
        .expect(404);
    });
  });

  describe('services', () => {
    it('creates, edits, moves between sections and reorders within one', async () => {
      const created = await api
        .send('post', '/services')
        .send({
          category: 'AI',
          title: 'AI Voiceovers',
          summary: 'Natural voiceovers in many languages.',
          tags: ['Voice'],
          icon: 'brain',
        })
        .expect(201);
      expect(created.body.order).toBe(2);

      const moved = await api
        .send('patch', `/services/${created.body.id}`)
        .send({ ...created.body, category: 'DEVELOPMENT' })
        .expect(200);
      expect(moved.body).toMatchObject({ category: 'DEVELOPMENT', order: 3 });

      const ids = ['desktop', 'web', 'mobile', created.body.id];
      const reordered = await api.send('put', '/services/order').send({ ids }).expect(200);
      expect(
        reordered.body
          .filter((s: { category: string }) => s.category === 'DEVELOPMENT')
          .map((s: { id: string }) => s.id),
      ).toEqual(ids);
      // Mixing sections is refused.
      await api
        .send('put', '/services/order')
        .send({ ids: ['web', 'ai-video'] })
        .expect(400);
    });

    it('hides unpublished services from the public site', async () => {
      const svc = serviceSeed.find((s) => s.id === 'mobile')!;
      await api
        .send('patch', '/services/mobile')
        .send({ ...svc, isPublished: false })
        .expect(200);
      const pub = await request(app.getHttpServer()).get('/api/v1/services').expect(200);
      expect(pub.body.map((s: { id: string }) => s.id)).not.toContain('mobile');
    });
  });

  describe('settings', () => {
    it('saves settings and the public endpoint reflects them', async () => {
      const next = {
        fitstyleUrl: 'https://fitstyle.example',
        contactEmail: 'hello@example.com',
        phone: '+2349169092924',
        whatsapp: '2349169092924',
      };
      await api.send('put', '/settings').send(next).expect(200);
      const pub = await request(app.getHttpServer()).get('/api/v1/settings/public').expect(200);
      expect(pub.body).toEqual(next);
      await api
        .send('put', '/settings')
        .send({ ...next, fitstyleUrl: 'not a url' })
        .expect(400);
    });
  });

  describe('uploads', () => {
    it('converts an image to a small WebP, serves it, and cleans up when replaced', async () => {
      const png = await sharp({
        create: { width: 2000, height: 1200, channels: 3, background: '#3f45b0' },
      })
        .png()
        .toBuffer();
      const up = await api.send('post', '/uploads').attach('file', png, 'photo.png').expect(201);
      expect(up.body.url).toMatch(/^\/uploads\/[0-9a-f-]+\.webp$/);

      const served = await request(app.getHttpServer()).get(up.body.url).expect(200);
      const meta = await sharp(served.body as Buffer).metadata();
      expect(meta).toMatchObject({ format: 'webp', width: 800, height: 480 });
      expect(served.headers['cache-control']).toContain('immutable');

      await api
        .send('patch', '/team/bright')
        .send({
          fullName: 'Akinkuotu Bright Toluwase',
          role: 'Software Engineer',
          photoUrl: up.body.url,
        })
        .expect(200);
      expect(await readdir(uploadDir)).toHaveLength(1);
      // Removing the photo deletes the file.
      await api
        .send('patch', '/team/bright')
        .send({ fullName: 'Akinkuotu Bright Toluwase', role: 'Software Engineer', photoUrl: '' })
        .expect(200);
      expect(await readdir(uploadDir)).toHaveLength(0);
    });

    it('rejects files that are not images, and oversized ones', async () => {
      await api
        .send('post', '/uploads')
        .attach('file', Buffer.from('<?php echo 1; ?>'), {
          filename: 'evil.png',
          contentType: 'image/png',
        })
        .expect(400);
      await api
        .send('post', '/uploads')
        .attach('file', Buffer.alloc(3 * 1024 * 1024 + 1), 'huge.jpg')
        .expect(413);
      await api.send('post', '/uploads').expect(400);
    });
  });
});
