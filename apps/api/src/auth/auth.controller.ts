import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { loginInputSchema, type LoginInput } from '@nigmaworks/shared';
import type { Response } from 'express';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { AdminGuard, type AdminRequest } from './admin.guard.js';
import { AuthService, SESSION_COOKIE } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** 5 attempts per minute per IP slows down password guessing. */
  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(
    @Body(new ZodValidationPipe(loginInputSchema)) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, admin } = await this.auth.login(body);
    res.cookie(SESSION_COOKIE, token, this.auth.cookieOptions());
    return admin;
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    // clearCookie needs the same attributes the cookie was set with (maxAge is ignored).
    res.clearCookie(SESSION_COOKIE, { ...this.auth.cookieOptions(), maxAge: undefined });
  }

  @Get('me')
  @UseGuards(AdminGuard)
  me(@Req() req: AdminRequest) {
    return req.admin;
  }
}
