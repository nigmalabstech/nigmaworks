import { Check, ExternalLink } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { FitstyleHero } from '@/components/illustrations/FitstyleHero';

const HIGHLIGHTS = [
  'Discover trending fits by style: streetwear, vintage, Y2K and more',
  'Shop looks and try them on virtually',
  'Share outfits with a fashion-loving community',
];

interface FitstyleProps {
  /** Empty until Fitstyle is live; the button is replaced by a "coming soon" note. */
  url: string;
}

/** Featured case study inside the Work section. */
export function Fitstyle({ url }: FitstyleProps) {
  return (
    <article
      id="fitstyle"
      aria-labelledby="fitstyle-title"
      className="scroll-mt-20 overflow-hidden rounded-3xl border border-border bg-surface shadow-sm"
    >
      <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <Reveal className="order-2 lg:order-1">
          <FitstyleHero className="mx-auto w-full max-w-md" />
        </Reveal>

        <div className="order-1 lg:order-2">
          <p className="text-sm font-semibold tracking-[0.2em] text-primary uppercase">
            Featured project · Mobile app
          </p>
          <h3 id="fitstyle-title" className="mt-3 text-3xl font-bold sm:text-4xl">
            Fitstyle: your style, discovered
          </h3>
          <p className="mt-4 text-lg text-muted">
            We designed and built Fitstyle, a fashion app where people find outfit inspiration, shop
            the look and share their own fits. It shows how we take an idea from first sketch to a
            polished, cross-platform app.
          </p>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="flex gap-3">
                <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            {url ? (
              <ButtonLink href={url} target="_blank" rel="noopener noreferrer">
                Visit Fitstyle <ExternalLink aria-hidden="true" className="size-4" />
                <span className="sr-only">(opens in a new tab)</span>
              </ButtonLink>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted">
                <span className="size-2 rounded-full bg-brand-amber-500" aria-hidden="true" />
                Fitstyle is launching soon
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
