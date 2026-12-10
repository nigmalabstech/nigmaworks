import { vi } from 'vitest';

type Reply = { status?: number; body?: unknown };
type Route = Reply | ((init?: RequestInit) => Reply);

/**
 * Fakes the API by method and path, e.g. `{ 'GET /team': { body: [...] } }`.
 * Unlisted routes answer 503, as if the API were down. Returns the fetch spy.
 */
export function mockApi(routes: Record<string, Route>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = new URL(String(input), 'http://localhost');
    const key = `${init?.method ?? 'GET'} ${url.pathname.replace(/^\/api\/v1/, '')}`;
    const route = routes[key];
    if (!route) return new Response(null, { status: 503 });
    const reply = typeof route === 'function' ? route(init) : route;
    return new Response(reply.body === undefined ? null : JSON.stringify(reply.body), {
      status: reply.status ?? 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

/** The fetch calls made to one route, e.g. `callsTo(spy, 'POST /contact')`. */
export function callsTo(spy: ReturnType<typeof mockApi>, route: string) {
  return spy.mock.calls.filter(([input, init]) => {
    const path = new URL(String(input), 'http://localhost').pathname.replace(/^\/api\/v1/, '');
    return `${init?.method ?? 'GET'} ${path}` === route;
  });
}
