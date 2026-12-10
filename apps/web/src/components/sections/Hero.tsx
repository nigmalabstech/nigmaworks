import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { WorkCollage } from '@/components/illustrations/WorkCollage';
import { useSettings } from '@/lib/content';

export function Hero() {
  const { whatsappHref } = useSettings();
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-gradient-to-b from-[var(--hero-from)] to-[var(--hero-to)]"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 lg:grid-cols-[1.1fr_1fr] lg:pb-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 text-sm font-medium text-heading">
            <span className="size-2 rounded-full bg-brand-mint-400" aria-hidden="true" />
            AI · Web · Mobile · Desktop
          </p>
          <h1
            id="hero-title"
            className="mt-6 text-4xl leading-[1.1] font-bold sm:text-5xl lg:text-6xl"
          >
            We build what your <span className="text-highlight">brand needs</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">
            Software innovation services for brands, content creators and businesses: AI video,
            custom AI models and cross-platform apps, designed and built in Nigeria.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#contact">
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
          <p className="mt-6 text-sm text-muted">
            Or{' '}
            <a href="#work" className="font-semibold">
              see what we've built
            </a>
            .
          </p>
        </div>
        <WorkCollage className="mx-auto max-w-lg lg:max-w-none" />
      </div>
    </section>
  );
}
