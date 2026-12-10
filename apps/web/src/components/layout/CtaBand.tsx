import { ArrowRight } from 'lucide-react';
import { useLocation } from 'react-router';
import { ButtonLink } from '@/components/ui/Button';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { HeroShapes } from '@/components/illustrations/HeroShapes';
import { useSettings } from '@/lib/content';

/** Closing call to action shown above the footer on every page. */
export function CtaBand() {
  const { whatsappHref } = useSettings();
  const { pathname } = useLocation();
  const contactHref = pathname === '/' ? '#contact' : '/#contact';

  return (
    <section aria-labelledby="cta-title" className="px-4 py-16 sm:px-6">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand-indigo-900 px-6 py-14 text-white sm:px-12">
        <HeroShapes className="pointer-events-none absolute -right-10 -bottom-10 hidden w-80 opacity-30 md:block" />
        <div className="relative max-w-2xl">
          <p className="font-display text-sm font-semibold tracking-[0.3em] uppercase">
            You ask. <span className="text-brand-sun-300">We build.</span>
          </p>
          <h2 id="cta-title" className="mt-4 text-3xl font-bold text-white sm:text-4xl">
            Have an idea? Let's build it together.
          </h2>
          <p className="mt-4 text-lg text-brand-indigo-50">
            Tell us where you are and where you want to be. We'll help you work out the best way to
            get there.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={contactHref} variant="accent">
              Start a project <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
            <ButtonLink
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              variant="whatsapp"
            >
              <WhatsAppIcon className="size-5" /> Chat on WhatsApp
              <span className="sr-only">(opens in a new tab)</span>
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
