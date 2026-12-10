import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AdminUser, LoginInput } from '@nigmaworks/shared';
import { ENV, type Env } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword, verifyPassword } from './passwords.js';

export const SESSION_COOKIE = 'nw_admin';

interface SessionClaims {
  sub: string;
}

@Injectable()
export class AuthService {
  /** Checked when the email is unknown, so wrong emails take as long as wrong passwords. */
  private readonly dummyHash = hashPassword('not-a-real-password-just-for-timing');

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** Returns a signed session token, or throws one generic error for any mismatch. */
  async login(input: LoginInput): Promise<{ token: string; admin: AdminUser }> {
    const user = await this.prisma.adminUser.findUnique({
      where: { email: input.email.trim().toLowerCase() },
    });
    const ok = await verifyPassword(user?.passwordHash ?? (await this.dummyHash), input.password);
    if (!user || !ok) throw new UnauthorizedException('Email or password is incorrect');

    const token = await this.jwt.signAsync({ sub: user.id } satisfies SessionClaims, {
      expiresIn: `${this.env.SESSION_HOURS}h`,
    });
    return { token, admin: { id: user.id, email: user.email, name: user.name } };
  }

  /** The admin a session token belongs to, or null if it is invalid, expired or revoked. */
  async verify(token: string | undefined): Promise<AdminUser | null> {
    if (!token) return null;
    try {
      const claims = await this.jwt.verifyAsync<SessionClaims>(token);
      return await this.prisma.adminUser.findUnique({
        where: { id: claims.sub },
        select: { id: true, email: true, name: true },
      });
    } catch {
      return null;
    }
  }

  cookieOptions() {
    return {
      httpOnly: true,
      secure: this.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      path: '/api',
      maxAge: this.env.SESSION_HOURS * 3_600_000,
    };
  }
}
