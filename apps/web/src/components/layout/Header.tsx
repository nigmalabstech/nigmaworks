import { Link } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="NigmaWorks home" className="flex items-center">
          <Logo title="" className="h-9 w-auto sm:h-10" />
        </Link>
        {/* Section navigation arrives in Phase 2. */}
        <ThemeToggle />
      </div>
    </header>
  );
}
