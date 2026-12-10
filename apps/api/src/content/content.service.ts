import { Injectable } from '@nestjs/common';
import {
  siteSettingsSchema,
  type Service,
  type SiteSettings,
  type TeamMember,
} from '@nigmaworks/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { settingsDefaults } from './defaults.js';

/** Drops null fields so responses match the shared schemas (optional, not nullable). */
function compact<T extends Record<string, unknown>>(row: T) {
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null)) as {
    [K in keyof T]: Exclude<T[K], null>;
  };
}

/** Read-only public content: team, services and site settings. */
@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  async team(): Promise<TeamMember[]> {
    const rows = await this.prisma.teamMember.findMany({
      where: { isPublished: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        fullName: true,
        role: true,
        bio: true,
        photoUrl: true,
        linkedinUrl: true,
        order: true,
      },
    });
    return rows.map(compact);
  }

  async services(category?: Service['category']): Promise<Service[]> {
    return this.prisma.service.findMany({
      where: { isPublished: true, ...(category && { category }) },
      orderBy: [{ category: 'asc' }, { order: 'asc' }],
      select: {
        id: true,
        category: true,
        title: true,
        audience: true,
        summary: true,
        tags: true,
        icon: true,
        order: true,
      },
    });
  }

  /** Stored settings merged over the defaults. Invalid stored values fall back to defaults. */
  async settings(): Promise<SiteSettings> {
    const rows = await this.prisma.siteSetting.findMany();
    const merged: Record<string, string> = { ...settingsDefaults };
    for (const { key, value } of rows) {
      if (key in settingsDefaults) merged[key] = value;
    }
    const parsed = siteSettingsSchema.safeParse(merged);
    return parsed.success ? parsed.data : settingsDefaults;
  }
}
