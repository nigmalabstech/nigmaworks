import { Outlet } from 'react-router';
import { Header } from './Header';
import { SkipLink } from './SkipLink';

export function RootLayout() {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
    </>
  );
}
