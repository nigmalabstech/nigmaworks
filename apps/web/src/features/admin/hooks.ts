import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import {
  adminServiceSchema,
  adminTeamMemberSchema,
  adminUserSchema,
  messageListSchema,
  siteSettingsSchema,
  type AdminUser,
} from '@nigmaworks/shared';
import { z } from 'zod';
import { ApiError } from '@/lib/api';
import { contentKeys } from '@/lib/content';
import { adminRequest } from './api';

export type MessageFilter = 'inbox' | 'archived' | 'all';

export const adminKeys = {
  me: ['admin', 'me'] as const,
  messages: ['admin', 'messages'] as const,
  messageList: (filter: MessageFilter, page: number) =>
    ['admin', 'messages', filter, page] as const,
  team: ['admin', 'team'] as const,
  services: ['admin', 'services'] as const,
  settings: ['admin', 'settings'] as const,
};

/** The signed-in admin, or null when signed out. */
export function useMe() {
  return useQuery({
    queryKey: adminKeys.me,
    queryFn: async (): Promise<AdminUser | null> => {
      try {
        return await adminRequest('GET', '/auth/me', { schema: adminUserSchema });
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
  });
}

export function useMessages(filter: MessageFilter, page: number) {
  return useQuery({
    queryKey: adminKeys.messageList(filter, page),
    queryFn: () =>
      adminRequest('GET', `/admin/messages?filter=${filter}&page=${page}`, {
        schema: messageListSchema,
      }),
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useAdminTeam() {
  return useQuery({
    queryKey: adminKeys.team,
    queryFn: () => adminRequest('GET', '/admin/team', { schema: z.array(adminTeamMemberSchema) }),
  });
}

export function useAdminServices() {
  return useQuery({
    queryKey: adminKeys.services,
    queryFn: () => adminRequest('GET', '/admin/services', { schema: z.array(adminServiceSchema) }),
  });
}

export function useAdminSettings() {
  return useQuery({
    queryKey: adminKeys.settings,
    queryFn: () => adminRequest('GET', '/admin/settings', { schema: siteSettingsSchema }),
  });
}

/**
 * A change in the admin. On success it refreshes the given admin lists and the public site's
 * content; if the session has ended it signs the admin out so they land on the sign-in page.
 */
export function useAdminMutation<TVars, TData = unknown>(
  mutationFn: (vars: TVars) => Promise<TData>,
  invalidate: QueryKey[],
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all([
        ...invalidate.map((queryKey) => qc.invalidateQueries({ queryKey })),
        ...Object.values(contentKeys).map((queryKey) => qc.invalidateQueries({ queryKey })),
      ]);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 401) qc.setQueryData(adminKeys.me, null);
    },
  });
}
