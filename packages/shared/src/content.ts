import { z } from 'zod';

export const teamMemberSchema = z.object({
  id: z.string(),
  fullName: z.string().min(2).max(120),
  role: z.string().min(2).max(80),
  bio: z.string().max(600).optional(),
  photoUrl: z.string().optional(),
  linkedinUrl: z.url().optional(),
  order: z.number().int().nonnegative(),
});
export type TeamMember = z.infer<typeof teamMemberSchema>;

export const SERVICE_CATEGORIES = ['AI', 'DEVELOPMENT'] as const;
export const serviceSchema = z.object({
  id: z.string(),
  category: z.enum(SERVICE_CATEGORIES),
  title: z.string().min(2).max(80),
  audience: z.string().max(120),
  summary: z.string().max(400),
  tags: z.array(z.string().max(40)).max(8),
  icon: z.string().max(40),
  order: z.number().int().nonnegative(),
});
export type Service = z.infer<typeof serviceSchema>;

/** Public, non-secret site settings editable from the admin. */
export const siteSettingsSchema = z.object({
  fitstyleUrl: z.union([z.url(), z.literal('')]),
  contactEmail: z.email(),
  phone: z.string().max(30),
  whatsapp: z.string().max(30),
});
export type SiteSettings = z.infer<typeof siteSettingsSchema>;
