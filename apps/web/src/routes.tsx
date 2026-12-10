import type { RouteObject } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { Home } from '@/pages/Home';
import { StyleGuide } from '@/pages/StyleGuide';
import { NotFound } from '@/pages/NotFound';

/** Shared by the browser router (App.tsx) and the build-time prerender (entry-server.tsx). */
export const routes: RouteObject[] = [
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
];
