import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { HeroShapes } from '@/components/illustrations/HeroShapes';

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-gradient-to-b from-[var(--hero-from)] to-[var(--hero-to)]"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 lg:grid-cols-[1.15fr_1fr] lg:pb-28">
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
            <ButtonLink href="#ai-services" variant="outline">
              Explore our services
            </ButtonLink>
          </div>
          <p className="mt-12 font-display text-sm font-semibold tracking-[0.3em] text-heading uppercase">
            You ask. <span className="text-highlight">We build.</span>
          </p>
        </div>
        <HeroShapes className="mx-auto w-full max-w-md lg:max-w-none" />
      </div>
    </section>
  );
}
