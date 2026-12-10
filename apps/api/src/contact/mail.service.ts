import { Inject, Injectable, Logger } from '@nestjs/common';
import nodemailer, { type SendMailOptions, type Transporter } from 'nodemailer';
import { ENV, type Env } from '../config/env.js';

/**
 * Sends email over SMTP. Without SMTP_HOST (local development) it logs the subject instead
 * of sending, so the contact form still works end to end.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  readonly enabled: boolean;

  constructor(@Inject(ENV) private readonly env: Env) {
    this.enabled = Boolean(env.SMTP_HOST);
    this.transporter = env.SMTP_HOST
      ? nodemailer.createTransport({
          host: env.SMTP_HOST,
          port: env.SMTP_PORT,
          secure: env.SMTP_PORT === 465,
          auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
        })
      : nodemailer.createTransport({ jsonTransport: true });
  }

  async send(options: SendMailOptions): Promise<void> {
    await this.transporter.sendMail({ from: this.env.MAIL_FROM, ...options });
    if (!this.enabled) {
      this.logger.log(`SMTP not configured, email not sent: "${String(options.subject)}"`);
    }
  }
}
