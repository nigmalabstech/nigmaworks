import { Controller, Get, Header, Query } from '@nestjs/common';
import { SERVICE_CATEGORIES } from '@nigmaworks/shared';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { ContentService } from './content.service.js';

/** Short shared caching: browsers and nginx may reuse responses for a minute. */
const PUBLIC_CACHE = 'public, max-age=60, stale-while-revalidate=600';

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
