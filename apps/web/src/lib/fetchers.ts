import { serviceSchema, siteSettingsSchema, teamMemberSchema } from '@nigmaworks/shared';
import { z } from 'zod';
import { apiGet } from './api';

/**
 * API calls with their response schemas. Loaded on demand by lib/content.ts so zod stays out
 * of the first-load bundle: the bundled content covers first paint anyway.
 */
export const fetchTeam = (signal?: AbortSignal) =>
  apiGet('/team', z.array(teamMemberSchema), signal);

export const fetchServices = (signal?: AbortSignal) =>
  apiGet('/services', z.array(serviceSchema), signal);

export const fetchSettings = (signal?: AbortSignal) =>
  apiGet('/settings/public', siteSettingsSchema, signal);
