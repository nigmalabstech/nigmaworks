import { useQuery } from '@tanstack/react-query';
import type { Service, ServiceInterest, SiteSettings, TeamMember } from '@nigmaworks/shared';
import {
  bundledPhotos,
  services as fallbackServices,
  settings as fallbackSettings,
  team as fallbackTeam,
} from '@/content/site';

/**
 * Live content from the API, with the bundled copy shown instantly while it loads and kept
 * if the API is slow, down or returns something unexpected. The page never waits on the API.
 */

const fetchers = () => import('./fetchers');

/** Contact-form options (kept here as plain strings so this file pulls in no zod). */
const INTERESTS: readonly ServiceInterest[] = [
  'ai-video',
  'ai-model-training',
  'web',
  'mobile',
  'desktop',
  'other',
];

export const contentKeys = {
  team: ['team'] as const,
  services: ['services'] as const,
  settings: ['settings'] as const,
};

export function useTeam(): TeamMember[] {
  const { data } = useQuery({
    queryKey: contentKeys.team,
    queryFn: async ({ signal }) => (await fetchers()).fetchTeam(signal),
  });
  // Seeded members have no uploaded photo yet: use the one bundled with the site.
  return (data ?? fallbackTeam).map((m) =>
    m.photoUrl || !bundledPhotos[m.id] ? m : { ...m, photoUrl: bundledPhotos[m.id] },
  );
}

export function useServices(category: Service['category']): Service[] {
  const { data } = useQuery({
    queryKey: contentKeys.services,
    queryFn: async ({ signal }) => (await fetchers()).fetchServices(signal),
  });
  return (data ?? fallbackServices)
    .filter((s) => s.category === category)
    .sort((a, b) => a.order - b.order);
}

/** Contact-form option for a service: its own id when it matches one, otherwise "other". */
export function serviceInterest(id: string): ServiceInterest {
  return (INTERESTS as readonly string[]).includes(id) ? (id as ServiceInterest) : 'other';
}

/** "+2349169092924" → "0916 909 2924"; other formats are shown as stored. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const local = digits.startsWith('234') && digits.length === 13 ? `0${digits.slice(3)}` : null;
  return local ? `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}` : phone;
}

export interface Settings extends SiteSettings {
  phoneDisplay: string;
  /** WhatsApp chat link with a friendly opening message the visitor can edit before sending. */
  whatsappHref: (message?: string) => string;
}

export function useSettings(): Settings {
  const { data } = useQuery({
    queryKey: contentKeys.settings,
    queryFn: async ({ signal }) => (await fetchers()).fetchSettings(signal),
  });
  const s = data ?? fallbackSettings;
  const whatsapp = s.whatsapp.replace(/\D/g, '');
  return {
    ...s,
    phoneDisplay: formatPhone(s.phone),
    whatsappHref: (message = "Hi NigmaWorks, I'd like to talk about a project.") =>
      `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`,
  };
}
