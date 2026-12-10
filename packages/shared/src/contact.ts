import { z } from 'zod';

export const SERVICE_INTERESTS = [
  'ai-video',
  'ai-model-training',
  'web',
  'mobile',
  'desktop',
  'other',
] as const;

export const serviceInterestSchema = z.enum(SERVICE_INTERESTS);
export type ServiceInterest = z.infer<typeof serviceInterestSchema>;

export const SERVICE_INTEREST_LABELS: Record<ServiceInterest, string> = {
  'ai-video': 'AI video creation',
  'ai-model-training': 'AI model training',
  web: 'Web development',
  mobile: 'Mobile app development',
  desktop: 'Desktop app development',
  other: 'Something else',
};

/** Payload the public contact form sends to POST /api/v1/contact. */
export const contactMessageInputSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.email('Please enter a valid email address').max(200),
  company: z.string().trim().max(150).optional(),
  service: serviceInterestSchema.optional(),
  message: z
    .string()
    .trim()
    .min(10, 'Tell us a little more (at least 10 characters)')
    .max(5000, 'Please keep your message under 5,000 characters'),
  /** Honeypot: real users never fill this hidden field. */
  website: z.string().max(0).optional(),
});
export type ContactMessageInput = z.infer<typeof contactMessageInputSchema>;

export const MESSAGE_STATUSES = ['NEW', 'READ', 'ARCHIVED'] as const;
export const messageStatusSchema = z.enum(MESSAGE_STATUSES);
export type MessageStatus = z.infer<typeof messageStatusSchema>;
