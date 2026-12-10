import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { contactMessageInputSchema, type ContactMessageInput } from '@nigmaworks/shared';
import type { Request } from 'express';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { ContactService } from './contact.service.js';

/**
 * Server-side version of the shared schema: the honeypot may arrive filled so the service can
 * discard it quietly (a 400 would tell bots they were caught).
 */
const contactBodySchema = contactMessageInputSchema.extend({
  website: z.string().max(500).optional(),
});

/** 5 messages per visitor per 15 minutes is plenty for people and stops floods. */
export const CONTACT_LIMIT = { limit: 5, ttl: 15 * 60_000 };

@Controller('contact')
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Post()
  @HttpCode(202)
  @Throttle({ default: CONTACT_LIMIT })
  async submit(
    @Body(new ZodValidationPipe(contactBodySchema)) body: ContactMessageInput,
    @Req() req: Request,
  ) {
    await this.contact.submit(body, { ip: req.ip, userAgent: req.get('user-agent') });
    return { ok: true };
  }
}
