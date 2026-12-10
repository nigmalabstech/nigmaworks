import { createHash } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ContactMessageInput } from '@nigmaworks/shared';
import { ENV, type Env } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { autoReplyEmail, notificationEmail } from './emails.js';
import { MailService } from './mail.service.js';

export interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);
  /** Email work still running; lets tests and shutdown wait for it. */
  private readonly pending = new Set<Promise<void>>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /**
   * Saves the message, then emails the team in the background so the visitor isn't kept
   * waiting on SMTP. A failed email never loses the message: it stays in the database with
   * the error recorded, for the admin inbox.
   */
  async submit(input: ContactMessageInput, meta: RequestMeta): Promise<void> {
    if (input.website) {
      // Honeypot filled: almost certainly a bot. Pretend it worked and keep nothing.
      this.logger.warn('Contact honeypot triggered; message discarded');
      return;
    }

    const saved = await this.prisma.contactMessage.create({
      data: {
        name: input.name,
        email: input.email,
        company: input.company || null,
        service: input.service ?? null,
        message: input.message,
        ipHash: meta.ip ? this.hashIp(meta.ip) : null,
        userAgent: meta.userAgent?.slice(0, 300) ?? null,
      },
    });

    const job = this.sendEmails({ ...input, id: saved.id, createdAt: saved.createdAt }).finally(
      () => this.pending.delete(job),
    );
    this.pending.add(job);
  }

  /** Resolves when all background emails have finished. */
  async settled(): Promise<void> {
    await Promise.allSettled([...this.pending]);
  }

  /**
   * Sends the team notification again (from the admin inbox) and records the outcome.
   * Returns false if it failed; the reason is stored on the message.
   */
  async resend(id: string): Promise<boolean> {
    const msg = await this.prisma.contactMessage.findUniqueOrThrow({ where: { id } });
    return this.notifyTeam({
      id: msg.id,
      createdAt: msg.createdAt,
      name: msg.name,
      email: msg.email,
      company: msg.company ?? undefined,
      service: (msg.service ?? undefined) as ContactMessageInput['service'],
      message: msg.message,
    });
  }

  private async sendEmails(msg: ContactMessageInput & { id: string; createdAt: Date }) {
    if (!(await this.notifyTeam(msg))) return;
    if (this.env.CONTACT_AUTOREPLY) {
      await this.mail
        .send({ to: msg.email, ...autoReplyEmail(msg.name) })
        .catch((err: unknown) =>
          this.logger.warn(`Auto-reply failed for message ${msg.id}: ${String(err)}`),
        );
    }
  }

  private async notifyTeam(
    msg: ContactMessageInput & { id: string; createdAt: Date },
  ): Promise<boolean> {
    try {
      await this.mail.send({ to: this.env.CONTACT_TO, ...notificationEmail(msg) });
      await this.prisma.contactMessage.update({
        where: { id: msg.id },
        // Without SMTP nothing actually left the server, so don't claim it was emailed.
        data: this.mail.enabled
          ? { emailedAt: new Date(), emailError: null }
          : { emailedAt: null, emailError: 'Not emailed: SMTP is not configured' },
      });
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      this.logger.error(`Notification email failed for message ${msg.id}: ${reason}`);
      await this.prisma.contactMessage
        .update({ where: { id: msg.id }, data: { emailError: reason.slice(0, 500) } })
        .catch(() => undefined);
      return false;
    }
    return this.mail.enabled;
  }

  private hashIp(ip: string): string {
    return createHash('sha256').update(`${this.env.IP_HASH_SALT}:${ip}`).digest('hex');
  }
}
