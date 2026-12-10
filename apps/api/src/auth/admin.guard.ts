import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { AdminUser } from '@nigmaworks/shared';
import type { Request } from 'express';
import { AuthService, SESSION_COOKIE } from './auth.service.js';

/** Header the admin UI sends on every change; a cross-site form can't set it. */
export const ADMIN_HEADER = 'x-nw-admin';

export type AdminRequest = Request & { admin: AdminUser };

/**
 * Lets a request through only with a valid session cookie. Changes (anything but GET) must
 * also carry the X-NW-Admin header, a second guard against cross-site requests on top of the
 * SameSite=Strict cookie.
 */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AdminRequest>();
    const admin = await this.auth.verify(req.cookies?.[SESSION_COOKIE]);
    if (!admin) throw new UnauthorizedException('Please sign in');
    if (req.method !== 'GET' && req.get(ADMIN_HEADER) !== '1') {
      throw new ForbiddenException('Missing admin header');
    }
    req.admin = admin;
    return true;
  }
}
