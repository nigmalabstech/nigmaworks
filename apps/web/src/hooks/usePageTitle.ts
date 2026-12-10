import { useEffect } from 'react';

export const SITE_NAME = 'NigmaWorks';

/**
 * Sets the browser tab title for a page, e.g. "Team · NigmaWorks admin", and puts the previous
 * title back when the page closes. The home page keeps the title from index.html.
 */
export function usePageTitle(title: string, suffix = SITE_NAME) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · ${suffix}`;
    return () => {
      document.title = previous;
    };
  }, [title, suffix]);
}
