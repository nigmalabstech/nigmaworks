import { Sparkles } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { Reveal } from '@/components/ui/Reveal';
import { ICONS } from '@/components/ui/icons';
import { processSteps } from '@/content/site';
import { serviceInterest, useServices } from '@/lib/content';
import { useContactPrefill } from '@/lib/contactPrefill';

const TILE_ACCENTS = ['bg-brand-mint-400', 'bg-brand-sun-300', 'bg-brand-peach-300'];

export function Development() {
  const { setService } = useContactPrefill();
  const platforms = useServices('DEVELOPMENT');

  return (
    <Section
      id="development"
      eyebrow="Web, Mobile & Desktop"
      title="Innovative cross-platform solutions"
      intro="We design and build software that works everywhere your customers are, for individuals with a bold idea and businesses ready to grow."
      className="bg-surface-tint/50"
    >
      <ul className="grid gap-6 sm:grid-cols-3">
        {platforms.map((p, i) => {
          const Icon = ICONS[p.icon] ?? Sparkles;
          return (
            <li key={p.id}>
              <Reveal className="h-full">
                <a
                  href="#contact"
                  onClick={() => setService(serviceInterest(p.id))}
                  className="group flex h-full flex-col rounded-3xl border border-border bg-surface p-6 text-text no-underline shadow-sm transition-shadow hover:shadow-md"
                >
                  <span
                    className={`flex size-12 items-center justify-center rounded-xl text-brand-indigo-900 ${TILE_ACCENTS[i % TILE_ACCENTS.length]}`}
                  >
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{p.title}</h3>
                  <p className="mt-2 text-muted">{p.summary}</p>
                  <span className="mt-auto pt-6 text-sm font-semibold text-link group-hover:underline">
                    Plan a {p.title.toLowerCase()} project →
                  </span>
                </a>
              </Reveal>
            </li>
          );
        })}
      </ul>

      <div className="mt-16">
        <h3 className="text-xl font-bold">How we work</h3>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-border bg-surface p-5">
              <span className="font-display text-sm font-bold text-primary">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="mt-2 font-display text-lg font-semibold text-heading">{step.title}</p>
              <p className="mt-1 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
