import { createBrowserRouter, RouterProvider } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { Home } from '@/pages/Home';
import { StyleGuide } from '@/pages/StyleGuide';
import { NotFound } from '@/pages/NotFound';
import { ThemeProvider } from '@/lib/theme';

const router = createBrowserRouter([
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
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
