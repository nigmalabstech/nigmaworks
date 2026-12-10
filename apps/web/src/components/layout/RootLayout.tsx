import { Outlet } from 'react-router';
import { ContactPrefillProvider } from '@/lib/contactPrefill';
import { CtaBand } from './CtaBand';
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
        <CtaBand />
      </main>
      <Footer />
    </ContactPrefillProvider>
  );
}
