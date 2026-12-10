import { createBrowserRouter, RouterProvider } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { Home } from '@/pages/Home';
import { StyleGuide } from '@/pages/StyleGuide';
import { NotFound } from '@/pages/NotFound';
import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/lib/theme';
import { createQueryClient } from '@/lib/queryClient';

const queryClient = createQueryClient();

const router = createBrowserRouter([
  {
    // The admin lives outside the public layout and is loaded only when visited.
    path: '/admin/*',
    lazy: async () => ({ Component: (await import('@/features/admin/AdminApp')).AdminApp }),
  },
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/styleguide', element: <StyleGuide /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
