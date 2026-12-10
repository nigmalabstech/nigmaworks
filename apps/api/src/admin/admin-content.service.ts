import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  type AdminService,
  type AdminTeamMember,
  type SiteSettings,
  serviceInputSchema,
  teamMemberInputSchema,
} from '@nigmaworks/shared';
import type { z } from 'zod';
import { ENV, type Env } from '../config/env.js';
import { ContentService } from '../content/content.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { removeImage } from './uploads.js';

type TeamInput = z.output<typeof teamMemberInputSchema>;
type ServiceInput = z.output<typeof serviceInputSchema>;

const teamSelect = {
  id: true,
  fullName: true,
  role: true,
  bio: true,
  photoUrl: true,
  linkedinUrl: true,
  order: true,
  isPublished: true,
} as const;

const serviceSelect = {
  id: true,
  category: true,
  title: true,
  audience: true,
  summary: true,
  tags: true,
  icon: true,
  order: true,
  isPublished: true,
} as const;

/** Team, services and settings as the admin sees them (drafts included). */
@Injectable()
export class AdminContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly content: ContentService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  // ---- Team ----

  team(): Promise<AdminTeamMember[]> {
    return this.prisma.teamMember.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      select: teamSelect,
    });
  }

  async createMember(input: TeamInput): Promise<AdminTeamMember> {
    const last = await this.prisma.teamMember.aggregate({ _max: { order: true } });
    return this.prisma.teamMember.create({
      data: { ...input, order: (last._max.order ?? -1) + 1 },
      select: teamSelect,
    });
  }

  async updateMember(id: string, input: TeamInput): Promise<AdminTeamMember> {
    const before = await this.findMember(id);
    const updated = await this.prisma.teamMember.update({
      where: { id },
      // Optional fields left empty are cleared.
      data: {
        ...input,
        bio: input.bio ?? null,
        photoUrl: input.photoUrl ?? null,
        linkedinUrl: input.linkedinUrl ?? null,
      },
      select: teamSelect,
    });
    if (before.photoUrl !== updated.photoUrl)
      await removeImage(this.env.UPLOAD_DIR, before.photoUrl);
    return updated;
  }

  async deleteMember(id: string): Promise<void> {
    const before = await this.findMember(id);
    await this.prisma.teamMember.delete({ where: { id } });
    await removeImage(this.env.UPLOAD_DIR, before.photoUrl);
  }

  async reorderTeam(ids: string[]): Promise<AdminTeamMember[]> {
    const existing = await this.prisma.teamMember.findMany({ select: { id: true } });
    this.assertSameIds(
      ids,
      existing.map((m) => m.id),
    );
    await this.prisma.$transaction(
      ids.map((id, order) => this.prisma.teamMember.update({ where: { id }, data: { order } })),
    );
    return this.team();
  }

  private async findMember(id: string) {
    const member = await this.prisma.teamMember.findUnique({ where: { id } });
    if (!member) throw new NotFoundException('Team member not found');
    return member;
  }

  // ---- Services ----

  services(): Promise<AdminService[]> {
    return this.prisma.service.findMany({
      orderBy: [{ category: 'asc' }, { order: 'asc' }, { createdAt: 'asc' }],
      select: serviceSelect,
    });
  }

  async createService(input: ServiceInput): Promise<AdminService> {
    const last = await this.prisma.service.aggregate({
      where: { category: input.category },
      _max: { order: true },
    });
    return this.prisma.service.create({
      data: { ...input, order: (last._max.order ?? -1) + 1 },
      select: serviceSelect,
    });
  }

  async updateService(id: string, input: ServiceInput): Promise<AdminService> {
    const before = await this.prisma.service.findUnique({ where: { id } });
    if (!before) throw new NotFoundException('Service not found');
    let order = before.order;
    if (before.category !== input.category) {
      // Moving to the other section: put it at the end there.
      const last = await this.prisma.service.aggregate({
        where: { category: input.category },
        _max: { order: true },
      });
      order = (last._max.order ?? -1) + 1;
    }
    return this.prisma.service.update({
      where: { id },
      data: { ...input, order },
      select: serviceSelect,
    });
  }

  async deleteService(id: string): Promise<void> {
    const deleted = await this.prisma.service.deleteMany({ where: { id } });
    if (deleted.count === 0) throw new NotFoundException('Service not found');
  }

  /** Reorders the services of one category; `ids` must be exactly that category's services. */
  async reorderServices(ids: string[]): Promise<AdminService[]> {
    const first = await this.prisma.service.findUnique({ where: { id: ids[0]! } });
    if (!first) throw new BadRequestException('Unknown service');
    const inCategory = await this.prisma.service.findMany({
      where: { category: first.category },
      select: { id: true },
    });
    this.assertSameIds(
      ids,
      inCategory.map((s) => s.id),
    );
    await this.prisma.$transaction(
      ids.map((id, order) => this.prisma.service.update({ where: { id }, data: { order } })),
    );
    return this.services();
  }

  // ---- Settings ----

  settings(): Promise<SiteSettings> {
    return this.content.settings();
  }

  async updateSettings(input: SiteSettings): Promise<SiteSettings> {
    await this.prisma.$transaction(
      Object.entries(input).map(([key, value]) =>
        this.prisma.siteSetting.upsert({
          where: { key },
          create: { key, value },
          update: { value },
        }),
      ),
    );
    return this.content.settings();
  }

  private assertSameIds(given: string[], actual: string[]) {
    const same =
      given.length === actual.length &&
      new Set(given).size === given.length &&
      given.every((id) => actual.includes(id));
    if (!same) throw new BadRequestException('The list changed while you were editing; reload it.');
  }
}
