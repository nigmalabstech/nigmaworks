import { Link } from 'react-router';

/** Temporary landing until the real sections land in Phase 2. */
export function Home() {
  return (
    <section
      aria-labelledby="hero-title"
      className="bg-gradient-to-b from-[var(--hero-from)] to-[var(--hero-to)]"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <h1 id="hero-title" className="max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
          We build what your <span className="text-highlight">brand needs</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Software innovation services for brands, content creators and businesses.
        </p>
        <p className="mt-10 text-sm font-semibold uppercase tracking-[0.3em] text-heading">
          You ask. <span className="text-highlight">We build.</span>
        </p>
        <Link
          to="/styleguide"
          className="mt-10 inline-flex min-h-11 items-center rounded-full bg-primary px-6 font-semibold text-on-primary no-underline transition-colors hover:bg-primary-hover"
        >
          View design tokens
        </Link>
      </div>
    </section>
  );
}
