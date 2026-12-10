import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('health')
@SkipThrottle()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  /** 200 when the API and database are up; 503 if the database can't be reached. */
  @Get()
  async check() {
    const uptime = Math.round(process.uptime());
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'up', uptime };
    } catch {
      throw new HttpException(
        { status: 'degraded', database: 'down', uptime },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }
}
