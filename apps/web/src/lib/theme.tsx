import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
import type { ReactNode } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

/** Keep in sync with the inline script in index.html. */
export const STORAGE_KEY = 'nw-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Used only when localStorage is unavailable (some private modes). */
let sessionPreference: ThemePreference = 'system';

function readPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return sessionPreference;
  }
}

function systemTheme(): ResolvedTheme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

export function resolveTheme(pref: ThemePreference, system: ResolvedTheme): ResolvedTheme {
  return pref === 'system' ? system : pref;
}

interface ThemeContextValue {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setPreference: (pref: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const prefListeners = new Set<() => void>();

function subscribePreference(onChange: () => void) {
  prefListeners.add(onChange);
  window.addEventListener('storage', onChange); // another tab changed it
  return () => {
    prefListeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

function subscribeSystem(onChange: () => void) {
  const mql = window.matchMedia(DARK_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

/** Puts the theme on <html>, as the inline script in index.html does before first paint. */
function applyTheme(pref: ThemePreference) {
  const root = document.documentElement;
  root.dataset.theme = resolveTheme(pref, systemTheme());
  root.dataset.themePref = pref;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Prerendered HTML (and hydration) use 'system' and light; the real values follow at once.
  const preference = useSyncExternalStore<ThemePreference>(
    subscribePreference,
    readPreference,
    () => 'system',
  );
  const system = useSyncExternalStore<ResolvedTheme>(subscribeSystem, systemTheme, () => 'light');

  // Apply once (normally already done by the inline script), then follow the device theme
  // live, e.g. when the OS switches to dark at sunset.
  useEffect(() => {
    applyTheme(readPreference());
    return subscribeSystem(() => applyTheme(readPreference()));
  }, []);

  const resolved = resolveTheme(preference, system);

  const setPreference = useCallback((pref: ThemePreference) => {
    try {
      if (pref === 'system') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      /* storage unavailable (private mode): the theme still applies for this visit */
      sessionPreference = pref;
    }
    applyTheme(pref);
    prefListeners.forEach((notify) => notify());
  }, []);

  const value = useMemo(
    () => ({ preference, resolved, setPreference }),
    [preference, resolved, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
