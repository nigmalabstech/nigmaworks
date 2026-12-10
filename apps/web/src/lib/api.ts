import type { z } from 'zod';

/** Same origin in production (nginx proxies /api); Vite proxies it in development. */
export const API_BASE = `${import.meta.env.VITE_API_URL ?? ''}/api/v1`;

/** Slow connections shouldn't leave the page waiting: fall back to bundled content instead. */
const TIMEOUT_MS = 8000;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`API request failed (${status})`);
    this.name = 'ApiError';
  }

  /** Field errors from the API's validation response, e.g. `{ email: 'Please enter…' }`. */
  get fieldErrors(): Record<string, string> {
    const errors = (this.body as { errors?: unknown } | null)?.errors;
    return errors && typeof errors === 'object' ? (errors as Record<string, string>) : {};
  }
}

function withTimeout(signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * GETs JSON and checks it against a shared schema, so a broken or unexpected response is
 * treated as a failure (and the site keeps its fallback) instead of breaking the page.
 */
export async function apiGet<S extends z.ZodType>(
  path: string,
  schema: S,
  signal?: AbortSignal,
): Promise<z.infer<S>> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: 'application/json' },
    signal: withTimeout(signal),
  });
  const body = await parseBody(res);
  if (!res.ok) throw new ApiError(res.status, body);
  return schema.parse(body);
}

export async function apiPost(path: string, data: unknown): Promise<unknown> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
    signal: withTimeout(),
  });
  const body = await parseBody(res);
  if (!res.ok) throw new ApiError(res.status, body);
  return body;
}
