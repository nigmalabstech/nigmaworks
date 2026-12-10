import { QueryClient } from '@tanstack/react-query';

/**
 * Site content barely changes, so keep it for 5 minutes and retry a failed request once.
 * While loading or after a failure, components show the bundled fallback content.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}
