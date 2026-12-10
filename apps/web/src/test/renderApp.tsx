import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { Home } from '@/pages/Home';
import { ThemeProvider } from '@/lib/theme';

/** A fresh cache per test, without retries, so failures show up immediately. */
export function testQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

/** Renders a component with the providers it needs (query cache). */
export function renderWithProviders(ui: ReactElement) {
  return render(<QueryClientProvider client={testQueryClient()}>{ui}</QueryClientProvider>);
}

/** Renders the home page inside the real layout, router and providers. */
export function renderHome() {
  const router = createMemoryRouter(
    [{ element: <RootLayout />, children: [{ path: '/', element: <Home /> }] }],
    { initialEntries: ['/'] },
  );
  return render(
    <QueryClientProvider client={testQueryClient()}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>,
  );
}
