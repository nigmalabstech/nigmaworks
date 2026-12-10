import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { Home } from '@/pages/Home';
import { ThemeProvider } from '@/lib/theme';

/** Renders the home page inside the real layout, router and providers. */
export function renderHome() {
  const router = createMemoryRouter(
    [{ element: <RootLayout />, children: [{ path: '/', element: <Home /> }] }],
    { initialEntries: ['/'] },
  );
  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}
