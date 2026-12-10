import { Injectable, NotFoundException } from '@nestjs/common';
import type { MessageList, MessageStatus } from '@nigmaworks/shared';
import { PrismaService } from '../prisma/prisma.service.js';

export type MessageFilter = 'inbox' | 'archived' | 'all';

const PAGE_SIZE = 20;

const messageSelect = {
  id: true,
  name: true,
  email: true,
  company: true,
  service: true,
  message: true,
  status: true,
  emailedAt: true,
  emailError: true,
  createdAt: true,
} as const;

@Injectable()
export class AdminMessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(filter: MessageFilter, page: number) {
    const where =
      filter === 'inbox'
        ? { status: { in: ['NEW', 'READ'] as MessageStatus[] } }
        : filter === 'archived'
          ? { status: 'ARCHIVED' as const }
          : {};
    const [items, total, grouped] = await Promise.all([
      this.prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: messageSelect,
      }),
      this.prisma.contactMessage.count({ where }),
      this.prisma.contactMessage.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    const counts = { NEW: 0, READ: 0, ARCHIVED: 0 };
    for (const g of grouped) counts[g.status] = g._count._all;
    return { items, total, counts } satisfies Omit<MessageList, 'items'> & { items: unknown[] };
  }

  async get(id: string) {
    const msg = await this.prisma.contactMessage.findUnique({
      where: { id },
      select: messageSelect,
    });
    if (!msg) throw new NotFoundException('Message not found');
    return msg;
  }

  async setStatus(id: string, status: MessageStatus) {
    await this.get(id);
    return this.prisma.contactMessage.update({
      where: { id },
      data: { status },
      select: messageSelect,
    });
  }

  async remove(id: string) {
    const deleted = await this.prisma.contactMessage.deleteMany({ where: { id } });
    if (deleted.count === 0) throw new NotFoundException('Message not found');
  }
}
