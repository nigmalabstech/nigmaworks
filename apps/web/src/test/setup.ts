import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
  // Some tests (e.g. tokens.test.ts) run in the node environment without DOM storage.
  if (typeof localStorage !== 'undefined') localStorage.clear();
});

/** Controllable matchMedia stub: call setSystemDark(true) to simulate the OS going dark. */
const listeners = new Set<(e: MediaQueryListEvent) => void>();
let systemDark = false;

export function setSystemDark(dark: boolean) {
  systemDark = dark;
  listeners.forEach((fn) => fn({ matches: dark } as MediaQueryListEvent));
}

vi.stubGlobal('matchMedia', (query: string) => ({
  get matches() {
    return query.includes('dark') ? systemDark : false;
  },
  media: query,
  onchange: null,
  addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.add(fn),
  removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.delete(fn),
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
}));

afterEach(() => setSystemDark(false));
