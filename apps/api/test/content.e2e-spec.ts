import type { INestApplication } from '@nestjs/common';
import { siteSettingsSchema, serviceSchema, teamMemberSchema } from '@nigmaworks/shared';
import request from 'supertest';
import { serviceSeed, settingsDefaults, teamSeed } from '../src/content/defaults.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp, resetDb } from './helpers.js';

describe('public content', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
  });

  beforeEach(async () => {
    await resetDb(prisma);
    await prisma.teamMember.createMany({ data: teamSeed });
    await prisma.service.createMany({ data: serviceSeed });
  });

  afterAll(() => app.close());

  it('lists published team members in order, matching the shared schema', async () => {
    await prisma.teamMember.create({
      data: { id: 'hidden', fullName: 'Draft Person', role: 'Intern', isPublished: false },
    });
    const res = await request(app.getHttpServer()).get('/api/v1/team').expect(200);
    expect(res.body.map((m: { id: string }) => m.id)).toEqual(teamSeed.map((m) => m.id));
    for (const member of res.body) expect(teamMemberSchema.parse(member)).toEqual(member);
    expect(res.headers['cache-control']).toBe('public, no-cache');
    // Revalidation is cheap: the same ETag gets a 304 with no body.
    const again = await request(app.getHttpServer())
      .get('/api/v1/team')
      .set('If-None-Match', res.headers.etag!)
      .expect(304);
    expect(again.text).toBe('');
  });

  it('lists services, optionally filtered by category', async () => {
    const all = await request(app.getHttpServer()).get('/api/v1/services').expect(200);
    expect(all.body).toHaveLength(serviceSeed.length);
    for (const s of all.body) expect(serviceSchema.parse(s)).toEqual(s);

    const ai = await request(app.getHttpServer()).get('/api/v1/services?category=AI').expect(200);
    expect(ai.body.map((s: { id: string }) => s.id)).toEqual(['ai-video', 'ai-model-training']);

    await request(app.getHttpServer()).get('/api/v1/services?category=nope').expect(400);
  });

  it('returns default settings, with stored values taking over', async () => {
    const before = await request(app.getHttpServer()).get('/api/v1/settings/public').expect(200);
    expect(before.body).toEqual(settingsDefaults);

    await prisma.siteSetting.createMany({
      data: [
        { key: 'fitstyleUrl', value: 'https://fitstyle.example' },
        { key: 'secretThing', value: 'never exposed' },
      ],
    });
    const after = await request(app.getHttpServer()).get('/api/v1/settings/public').expect(200);
    expect(siteSettingsSchema.parse(after.body)).toEqual(after.body);
    expect(after.body.fitstyleUrl).toBe('https://fitstyle.example');
    expect(after.body).not.toHaveProperty('secretThing');
  });
});
