import { z } from 'zod';

const bool = (fallback: 'true' | 'false') =>
  z
    .enum(['true', 'false'])
    .default(fallback)
    .transform((v) => v === 'true');

/** Validated environment. The app refuses to start with a bad config. */
export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    CORS_ORIGINS: z
      .string()
      .default('http://localhost:5173')
      .transform((s) =>
        s
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean),
      ),
    /** Number of reverse proxies in front of the API (1 behind nginx), so req.ip is the visitor. */
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    DATABASE_URL: z
      .string()
      .default('postgresql://nigmaworks:nigmaworks@localhost:5433/nigmaworks'),
    /** Signs admin session cookies. Must be a long random string in production. */
    JWT_SECRET: z.string().default('dev-only-jwt-secret-change-me'),
    /** How long an admin stays signed in. */
    SESSION_HOURS: z.coerce
      .number()
      .positive()
      .max(24 * 30)
      .default(8),
    /** Where uploaded images are stored (served at /uploads). */
    UPLOAD_DIR: z.string().default('uploads'),
    /** Salt for hashing sender IPs. Must be a long random string in production. */
    IP_HASH_SALT: z.string().default('dev-only-salt'),

    // Email. Without SMTP_HOST, emails are logged instead of sent (fine for development).
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    MAIL_FROM: z.string().default('NigmaWorks <no-reply@localhost>'),
    /** Where new contact messages are sent. */
    CONTACT_TO: z.email().default('nigmalabstech@gmail.com'),
    /** Send a short "we got your message" email to the sender. */
    CONTACT_AUTOREPLY: bool('true'),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== 'production') return;
    if (env.IP_HASH_SALT === 'dev-only-salt' || env.IP_HASH_SALT.length < 16) {
      ctx.addIssue({
        code: 'custom',
        path: ['IP_HASH_SALT'],
        message: 'Set a random IP_HASH_SALT of at least 16 characters in production',
      });
    }
    if (env.JWT_SECRET === 'dev-only-jwt-secret-change-me' || env.JWT_SECRET.length < 32) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'Set a random JWT_SECRET of at least 32 characters in production',
      });
    }
    if (!env.SMTP_HOST) {
      ctx.addIssue({
        code: 'custom',
        path: ['SMTP_HOST'],
        message: 'SMTP_HOST is required in production, or contact messages are never emailed',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

/** Injection token for the validated environment. */
export const ENV = Symbol('ENV');

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}
