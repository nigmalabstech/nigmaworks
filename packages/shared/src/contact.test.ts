import { describe, expect, it } from 'vitest';
import { contactMessageInputSchema } from './contact.js';

const valid = {
  name: 'Ada Obi',
  email: 'ada@example.com',
  message: 'We would like a mobile app for our store.',
};

describe('contactMessageInputSchema', () => {
  it('accepts a valid message', () => {
    expect(contactMessageInputSchema.safeParse(valid).success).toBe(true);
  });

  it('trims and rejects a too-short message', () => {
    const r = contactMessageInputSchema.safeParse({ ...valid, message: '   hi   ' });
    expect(r.success).toBe(false);
  });

  it('rejects a bad email', () => {
    expect(contactMessageInputSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false);
  });

  it('rejects a filled honeypot', () => {
    expect(contactMessageInputSchema.safeParse({ ...valid, website: 'spam.com' }).success).toBe(
      false,
    );
  });
});
