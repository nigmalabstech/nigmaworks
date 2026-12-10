import { Controller, Get, Header, Query } from '@nestjs/common';
import { SERVICE_CATEGORIES } from '@nigmaworks/shared';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { ContentService } from './content.service.js';

/**
 * Browsers keep a copy but check it on every visit. Express adds an ETag, so an unchanged
 * response comes back as a tiny 304, and admin edits show up straight away.
 */
const PUBLIC_CACHE = 'public, no-cache';

const servicesQuery = z.object({ category: z.enum(SERVICE_CATEGORIES).optional() });

@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('team')
  @Header('Cache-Control', PUBLIC_CACHE)
  team() {
    return this.content.team();
  }

  @Get('services')
  @Header('Cache-Control', PUBLIC_CACHE)
  services(@Query(new ZodValidationPipe(servicesQuery)) query: z.infer<typeof servicesQuery>) {
    return this.content.services(query.category);
  }

  @Get('settings/public')
  @Header('Cache-Control', PUBLIC_CACHE)
  settings() {
    return this.content.settings();
  }
}
