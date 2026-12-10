import { loadEnv } from './env.js';

describe('loadEnv', () => {
  it('applies defaults and splits CORS origins', () => {
    const env = loadEnv({ CORS_ORIGINS: 'https://a.com, https://b.com' });
    expect(env.PORT).toBe(3000);
    expect(env.CORS_ORIGINS).toEqual(['https://a.com', 'https://b.com']);
  });

  it('rejects an invalid port', () => {
    expect(() => loadEnv({ PORT: 'abc' })).toThrow(/Invalid environment/);
  });
});

describe('loadEnv in production', () => {
  it('requires a real IP salt and SMTP settings', () => {
    expect(() => loadEnv({ NODE_ENV: 'production' })).toThrow(
      /IP_HASH_SALT[\s\S]*JWT_SECRET[\s\S]*SMTP_HOST/,
    );
  });

  it('accepts a complete production config', () => {
    const env = loadEnv({
      NODE_ENV: 'production',
      IP_HASH_SALT: 'a-long-random-salt-value',
      JWT_SECRET: 'x'.repeat(32),
      SMTP_HOST: 'mail.example.com',
      CONTACT_AUTOREPLY: 'false',
    });
    expect(env.SMTP_PORT).toBe(587);
    expect(env.CONTACT_AUTOREPLY).toBe(false);
  });
});
