import { Outlet } from 'react-router';
import { ContactPrefillProvider } from '@/lib/contactPrefill';
import { Footer } from './Footer';
import { Header } from './Header';
import { SkipLink } from './SkipLink';

export function RootLayout() {
  return (
    <ContactPrefillProvider>
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
    </ContactPrefillProvider>
  );
}
