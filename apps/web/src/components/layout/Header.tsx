import { useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { buttonClass } from '@/components/ui/Button';
import { navLinks } from '@/content/site';
import { useScrollSpy } from '@/hooks/useScrollSpy';

const SECTION_IDS = navLinks.map((l) => l.id);

export function Header() {
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const active = useScrollSpy(onHome ? SECTION_IDS : []);
  const menuRef = useRef<HTMLDialogElement>(null);

  // Anchors work from any page: on sub-pages they point back to the home sections.
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const closeMenu = () => menuRef.current?.close();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="NigmaWorks home" className="flex shrink-0 items-center">
          <Logo title="" className="h-9 w-auto sm:h-10" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a
                  href={href(l.id)}
                  aria-current={active === l.id ? 'true' : undefined}
                  className={`rounded-full px-3 py-2 text-sm font-medium no-underline transition-colors hover:bg-surface-tint hover:text-heading ${
                    active === l.id ? 'bg-surface-tint text-heading' : 'text-muted'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <div className="hidden md:block">
            <a href={href('contact')} className={buttonClass('primary', 'text-sm')}>
              Start a project
            </a>
          </div>
          <button
            type="button"
            onClick={() => menuRef.current?.showModal()}
            aria-haspopup="dialog"
            className="flex size-11 items-center justify-center rounded-full border border-border text-heading lg:hidden"
          >
            <Menu aria-hidden="true" className="size-5" />
            <span className="sr-only">Open menu</span>
          </button>
        </div>
      </div>

      {/* Native modal dialog: traps focus, closes on Esc and makes the page behind inert. */}
      {/* Clicking the backdrop closes the menu; keyboard users close it with Esc or the button. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={menuRef}
        aria-label="Site menu"
        onClick={(e) => e.target === menuRef.current && closeMenu()}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-bg p-0 text-text backdrop:bg-brand-indigo-950/60 backdrop:backdrop-blur-sm open:flex open:flex-col"
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Logo title="NigmaWorks" className="h-9 w-auto" />
          <button
            type="button"
            onClick={closeMenu}
            className="flex size-11 items-center justify-center rounded-full border border-border text-heading"
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">Close menu</span>
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-6">
          <ul className="space-y-1">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a
                  href={href(l.id)}
                  onClick={closeMenu}
                  aria-current={active === l.id ? 'true' : undefined}
                  className="flex min-h-12 items-center rounded-xl px-4 font-display text-xl font-semibold text-heading no-underline hover:bg-surface-tint aria-[current]:bg-surface-tint"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-border p-4">
          <a
            href={href('contact')}
            onClick={closeMenu}
            className={buttonClass('primary', 'w-full')}
          >
            Start a project
          </a>
        </div>
      </dialog>
    </header>
  );
}
