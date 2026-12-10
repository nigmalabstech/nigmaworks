import type { z } from 'zod';
import { API_BASE, ApiError } from '@/lib/api';

/** Header the API requires on every admin change (see AdminGuard). */
const ADMIN_HEADERS = { 'X-NW-Admin': '1', Accept: 'application/json' };

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

/**
 * Calls the admin API with the session cookie. JSON bodies are sent as JSON, FormData as
 * multipart; responses are checked against `schema` when one is given.
 */
export async function adminRequest<S extends z.ZodType>(
  method: Method,
  path: string,
  options: { body?: unknown; schema?: S } = {},
): Promise<z.infer<S>> {
  const isForm = options.body instanceof FormData;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      ...ADMIN_HEADERS,
      ...(options.body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
    },
    body:
      options.body === undefined
        ? undefined
        : isForm
          ? (options.body as FormData)
          : JSON.stringify(options.body),
  });
  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  if (!res.ok) throw new ApiError(res.status, body);
  return options.schema ? options.schema.parse(body) : (body as z.infer<S>);
}

/** A short, human message for a failed request. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 401) return 'Your session has ended. Please sign in again.';
    if (err.status === 413) return 'That file is too big. Use an image under 3 MB.';
    if (err.status === 429) return 'Too many attempts. Please wait a minute and try again.';
    const message = (err.body as { message?: unknown } | null)?.message;
    if (typeof message === 'string' && message !== 'Validation failed') return message;
    const first = Object.values(err.fieldErrors)[0];
    if (first) return first;
    if (err.status >= 500) return 'Something went wrong on the server. Please try again.';
  }
  if (err instanceof TypeError) return "Can't reach the server. Check your connection.";
  return 'Something went wrong. Please try again.';
}
