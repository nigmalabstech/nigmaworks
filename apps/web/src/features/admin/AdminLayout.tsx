import { useEffect } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Inbox, LogOut, Settings, Sparkles, Users } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { adminRequest, errorMessage } from './api';
import { adminKeys, useMe, useMessages } from './hooks';
import { Loading, NotifyProvider } from './ui';

const NAV = [
  { to: '/admin', label: 'Inbox', Icon: Inbox, end: true },
  { to: '/admin/team', label: 'Team', Icon: Users },
  { to: '/admin/services', label: 'Services', Icon: Sparkles },
  { to: '/admin/settings', label: 'Settings', Icon: Settings },
];

/** Keeps admin pages out of search engines. */
export function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
}

function NewCount() {
  const { data } = useMessages('inbox', 1);
  const count = data?.counts.NEW ?? 0;
  if (!count) return null;
  return (
    <span className="ml-auto rounded-full bg-accent px-2 text-xs font-bold text-on-accent">
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">({count} new)</span>
    </span>
  );
}

/** Admin shell: sign-in check, navigation and sign-out. */
export function AdminLayout() {
  useNoIndex();
  const location = useLocation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: me, isPending, error, refetch } = useMe();

  if (isPending) return <Loading label="Checking your session…" />;
  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p role="alert">{errorMessage(error)}</p>
        <Button className="mt-6" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (!me) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const signOut = async () => {
    await adminRequest('POST', '/auth/logout').catch(() => undefined);
    qc.removeQueries({ queryKey: ['admin'] });
    qc.setQueryData(adminKeys.me, null);
    navigate('/admin/login', { replace: true });
  };

  return (
    <NotifyProvider>
      <div className="min-h-dvh bg-surface-tint/40 md:grid md:grid-cols-[15rem_1fr]">
        <a
          href="#admin-main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <aside className="border-b border-border bg-surface md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:border-r md:border-b-0">
          <div className="flex items-center justify-between gap-3 p-4">
            <NavLink to="/admin" aria-label="NigmaWorks admin home">
              <Logo title="" className="h-9 w-auto" />
            </NavLink>
            <span className="rounded-full bg-surface-tint px-2.5 py-0.5 text-xs font-semibold text-primary">
              Admin
            </span>
          </div>
          <nav aria-label="Admin" className="px-2 pb-2 md:flex-1 md:pb-0">
            <ul className="grid grid-cols-2 gap-1 sm:flex sm:flex-wrap md:flex-col">
              {NAV.map(({ to, label, Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium whitespace-nowrap no-underline ${
                        isActive
                          ? 'bg-surface-tint text-primary'
                          : 'text-text hover:bg-surface-tint/60'
                      }`
                    }
                  >
                    <Icon aria-hidden="true" className="size-5" />
                    {label}
                    {label === 'Inbox' && <NewCount />}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden space-y-3 border-t border-border p-4 md:block">
            <ThemeToggle />
            <p className="truncate text-sm text-muted" title={me.email}>
              Signed in as <strong className="text-heading">{me.email}</strong>
            </p>
            <a href="/" target="_blank" rel="noopener" className="flex items-center gap-2 text-sm">
              <ExternalLink aria-hidden="true" className="size-4" /> View the website
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <Button variant="outline" className="w-full" onClick={() => void signOut()}>
              <LogOut aria-hidden="true" className="size-4" /> Sign out
            </Button>
          </div>
        </aside>
        <main id="admin-main" tabIndex={-1} className="min-w-0 px-4 py-8 outline-none sm:px-8">
          <Outlet />
          <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-border pt-6 md:hidden">
            <p className="w-full text-sm text-muted">Signed in as {me.email}</p>
            <Button variant="outline" onClick={() => void signOut()}>
              <LogOut aria-hidden="true" className="size-4" /> Sign out
            </Button>
            <a href="/" className="text-sm">
              View the website
            </a>
          </div>
        </main>
      </div>
    </NotifyProvider>
  );
}
