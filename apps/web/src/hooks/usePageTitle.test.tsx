import { render } from '@testing-library/react';
import { usePageTitle } from './usePageTitle';

function Page({ title }: { title: string }) {
  usePageTitle(title);
  return null;
}

it('sets the tab title and restores the previous one when the page closes', () => {
  document.title = 'NigmaWorks — We build what your brand needs';
  const { unmount } = render(<Page title="Page not found" />);
  expect(document.title).toBe('Page not found · NigmaWorks');
  unmount();
  expect(document.title).toBe('NigmaWorks — We build what your brand needs');
});
