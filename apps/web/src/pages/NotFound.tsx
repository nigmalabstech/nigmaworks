import { Link } from 'react-router';
import { usePageTitle } from '@/hooks/usePageTitle';

export function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-semibold">This piece of the puzzle is missing</h1>
      <p className="mt-2 text-muted">The page you are looking for does not exist or has moved.</p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-full bg-primary px-6 font-semibold text-on-primary no-underline hover:bg-primary-hover"
      >
        Back to home
      </Link>
    </div>
  );
}
