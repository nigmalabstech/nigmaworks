import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// No real network in tests: the API looks "down" unless a test mocks it (see test/api.ts).
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 503 })),
  );
});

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

// jsdom has no <dialog> modal support yet.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
}

// jsdom does not implement media playback: simulate play/pause and their events.
if (typeof HTMLMediaElement !== 'undefined') {
  Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
    configurable: true,
    get(this: HTMLMediaElement & { _paused?: boolean }) {
      return this._paused ?? true;
    },
  });
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement & { _paused?: boolean }) {
    this._paused = false;
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function (this: HTMLMediaElement & { _paused?: boolean }) {
    this._paused = true;
    this.dispatchEvent(new Event('pause'));
  };
}
