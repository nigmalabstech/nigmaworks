import { useSyncExternalStore } from 'react';

const noSubscription = () => () => {};

/**
 * A value read from the browser that does not change while the page is open (e.g. whether
 * IntersectionObserver exists). The prerendered HTML and the first browser render use
 * `serverValue`, so hydration matches; React then re-renders with the real value.
 */
export function useClientValue<T>(read: () => T, serverValue: T): T {
  return useSyncExternalStore(noSubscription, read, () => serverValue);
}
