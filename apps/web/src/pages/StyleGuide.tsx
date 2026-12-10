import { Logo } from '@/components/brand/Logo';
import { usePageTitle } from '@/hooks/usePageTitle';

const SEMANTIC = [
  ['bg', 'Page background'],
  ['surface', 'Cards, panels'],
  ['surface-tint', 'Tinted panels'],
  ['text', 'Body text'],
  ['heading', 'Headings'],
  ['muted', 'Secondary text'],
  ['border', 'Borders'],
  ['primary', 'Primary actions'],
  ['link', 'Links'],
  ['accent', 'Highlight fills'],
  ['highlight', 'Highlighted words'],
  ['secondary', 'Secondary CTA'],
  ['focus-ring', 'Focus outline'],
] as const;

const BRAND = [
  'indigo-950',
  'indigo-900',
  'indigo-600',
  'indigo-400',
  'indigo-50',
  'amber-500',
  'sky-200',
  'sun-300',
  'mint-400',
  'peach-300',
  'magenta-600',
] as const;

function Swatch({ name, cssVar, note }: { name: string; cssVar: string; note?: string }) {
  return (
    <li className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="h-16" style={{ background: `var(${cssVar})` }} />
      <div className="p-3 text-sm">
        <p className="font-semibold text-heading">{name}</p>
        {note && <p className="text-muted">{note}</p>}
      </div>
    </li>
  );
}

/** Internal reference page for the design system. Not linked from the public nav. */
export function StyleGuide() {
  usePageTitle('Style guide');
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">Design tokens</h1>
        <p className="mt-2 text-muted">
          Switch the theme in the header to see every token in light and dark.
        </p>
      </header>

      <section aria-labelledby="logo-h" className="space-y-4">
        <h2 id="logo-h" className="text-2xl font-semibold">
          Logo
        </h2>
        <div className="flex flex-wrap items-center gap-10 rounded-2xl border border-border bg-surface p-8">
          <Logo className="h-20 w-auto" />
          <Logo variant="mark" className="h-20 w-auto" />
        </div>
      </section>

      <section aria-labelledby="sem-h" className="space-y-4">
        <h2 id="sem-h" className="text-2xl font-semibold">
          Semantic colours
        </h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SEMANTIC.map(([name, note]) => (
            <Swatch key={name} name={name} cssVar={`--${name}`} note={note} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="brand-h" className="space-y-4">
        <h2 id="brand-h" className="text-2xl font-semibold">
          Brand palette
        </h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {BRAND.map((name) => (
            <Swatch key={name} name={name} cssVar={`--brand-${name}`} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="type-h" className="space-y-4">
        <h2 id="type-h" className="text-2xl font-semibold">
          Typography
        </h2>
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-8">
          <p className="font-display text-5xl font-bold text-heading">Lexend display</p>
          <p className="font-display text-2xl font-semibold text-heading">
            Headings use Lexend, a rounded geometric face that echoes the logo.
          </p>
          <p className="max-w-2xl text-base">
            Body text uses Inter for readability at small sizes. Both fonts are self-hosted, so no
            request goes to Google Fonts. <a href="#type-h">This is a link.</a>
          </p>
          <p className="text-sm text-muted">Muted text for captions and secondary details.</p>
        </div>
      </section>

      <section aria-labelledby="btn-h" className="space-y-4">
        <h2 id="btn-h" className="text-2xl font-semibold">
          Buttons
        </h2>
        <div className="flex flex-wrap gap-4 rounded-2xl border border-border bg-surface p-8">
          <button className="min-h-11 rounded-full bg-primary px-6 font-semibold text-on-primary hover:bg-primary-hover">
            Primary
          </button>
          <button className="min-h-11 rounded-full bg-secondary px-6 font-semibold text-on-secondary">
            Secondary
          </button>
          <button className="min-h-11 rounded-full bg-accent px-6 font-semibold text-on-accent">
            Accent
          </button>
          <button className="min-h-11 rounded-full border border-border px-6 font-semibold text-heading hover:bg-surface-tint">
            Outline
          </button>
        </div>
      </section>
    </div>
  );
}
