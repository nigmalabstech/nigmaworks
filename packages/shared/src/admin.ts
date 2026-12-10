import { z } from 'zod';
import { MESSAGE_STATUSES, SERVICE_INTERESTS } from './contact.js';
import { SERVICE_CATEGORIES, siteSettingsSchema } from './content.js';

/** Request and response shapes for the admin area, shared by the API and the admin UI. */

export const loginInputSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter your admin email address').max(200)),
  password: z.string().min(1, 'Enter your password').max(200),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const adminUserSchema = z.object({ id: z.string(), email: z.email(), name: z.string() });
export type AdminUser = z.infer<typeof adminUserSchema>;

/** An uploaded file (`/uploads/…`) or a full https address. */
const imageUrl = z
  .string()
  .max(500)
  .refine((v) => v.startsWith('/uploads/') || /^https:\/\//.test(v), 'Use an uploaded photo');

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || undefined)
    .optional();

export const teamMemberInputSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter a full name').max(120),
  role: z.string().trim().min(2, 'Enter a role').max(80),
  bio: optionalText(600),
  photoUrl: imageUrl.optional().or(z.literal('').transform(() => undefined)),
  linkedinUrl: z
    .url('Enter a full link, starting with https://')
    .max(300)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  isPublished: z.boolean().default(true),
});
export type TeamMemberInput = z.input<typeof teamMemberInputSchema>;

export const adminTeamMemberSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  role: z.string(),
  bio: z.string().nullable(),
  photoUrl: z.string().nullable(),
  linkedinUrl: z.string().nullable(),
  order: z.number().int(),
  isPublished: z.boolean(),
});
export type AdminTeamMember = z.infer<typeof adminTeamMemberSchema>;

export const serviceInputSchema = z.object({
  category: z.enum(SERVICE_CATEGORIES),
  title: z.string().trim().min(2, 'Enter a title').max(80),
  audience: z.string().trim().max(120).default(''),
  summary: z.string().trim().min(10, 'Write at least a short sentence').max(400),
  tags: z.array(z.string().trim().min(1).max(40)).max(8, 'Use 8 tags or fewer').default([]),
  icon: z.string().trim().min(1).max(40),
  isPublished: z.boolean().default(true),
});
export type ServiceInput = z.input<typeof serviceInputSchema>;

export const adminServiceSchema = serviceInputSchema.extend({
  id: z.string(),
  order: z.number().int(),
  audience: z.string(),
  tags: z.array(z.string()),
  isPublished: z.boolean(),
});
export type AdminService = z.infer<typeof adminServiceSchema>;

/** New order for a list: every id, first to last. */
export const reorderInputSchema = z.object({ ids: z.array(z.string()).min(1).max(200) });

export const settingsInputSchema = siteSettingsSchema;

export const adminMessageSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  company: z.string().nullable(),
  service: z.enum(SERVICE_INTERESTS).nullable().catch(null),
  message: z.string(),
  status: z.enum(MESSAGE_STATUSES),
  emailedAt: z.string().nullable(),
  emailError: z.string().nullable(),
  createdAt: z.string(),
});
export type AdminMessage = z.infer<typeof adminMessageSchema>;

export const messageListSchema = z.object({
  items: z.array(adminMessageSchema),
  total: z.number().int(),
  counts: z.object({ NEW: z.number(), READ: z.number(), ARCHIVED: z.number() }),
});
export type MessageList = z.infer<typeof messageListSchema>;

export const messageUpdateSchema = z.object({ status: z.enum(MESSAGE_STATUSES) });

export const uploadResultSchema = z.object({ url: z.string() });
