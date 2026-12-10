import type { ReactNode } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { ICONS } from '@/components/ui/icons';
import { buttonClass } from '@/components/ui/Button';
import { ShowcaseVideo } from '@/components/media/ShowcaseVideo';
import { ModelTrainingAnimation } from '@/components/illustrations/ModelTrainingAnimation';
import { serviceInterest, useServices } from '@/lib/content';
import { useContactPrefill } from '@/lib/contactPrefill';
import { useStackedCards } from '@/hooks/useStackedCards';
import foodTruckVideo from '@/assets/showcase/food-truck.mp4';
import foodTruckPoster from '@/assets/showcase/food-truck-poster.jpg?w=960&format=webp&imagetools';

const ACCENTS = [
  'from-brand-indigo-600 to-brand-indigo-400',
  'from-brand-magenta-600 to-brand-peach-300',
];

/** Visual for each service card: real work where we have it, an illustration otherwise. */
const MEDIA: Record<string, { node: ReactNode; caption: string }> = {
  'ai-video': {
    node: (
      <ShowcaseVideo
        src={foodTruckVideo}
        poster={foodTruckPoster}
        label="AI-generated cartoon short made by the NigmaWorks team: a food truck cook serves Santa a burger on a snowy street, as a puppy watches and fireworks light up the night sky."
        className="aspect-video w-full md:aspect-auto md:h-full md:min-h-[26rem]"
      />
    ),
    caption: 'Made by our team with AI: a festive food truck short.',
  },
  'ai-model-training': {
    node: <ModelTrainingAnimation className="aspect-video w-full" />,
    caption: 'From raw images and text to a model you can trust.',
  },
};

export function AiServices() {
  const { setService } = useContactPrefill();
  const aiServices = useServices('AI');
  const { itemRef, cardRef } = useStackedCards(aiServices.length);

  return (
    <Section
      id="ai-services"
      eyebrow="AI Services"
      title="Put AI to work for your brand"
      intro="From scroll-stopping video to models trained on your own data, we turn AI into results you can use."
    >
      {/*
        Scroll stack: on desktop each card sticks below the header and the next one slides up
        over it, so the services are seen one at a time. On phones they simply follow each other.
      */}
      <ol className="space-y-8 md:space-y-0">
        {aiServices.map((s, i) => {
          const Icon = ICONS[s.icon] ?? Sparkles;
          const media = MEDIA[s.id];
          return (
            <li
              key={s.id}
              ref={itemRef(i)}
              // The gap sits above each later card: a bottom margin would count towards the
              // sticky card's own box and release it before the next card covers it.
              className={`md:sticky ${i > 0 ? 'md:mt-[45vh]' : ''}`}
              style={{ top: `calc(5.5rem + ${i * 1.5}rem)` }}
            >
              <article
                ref={cardRef(i)}
                aria-labelledby={`${s.id}-title`}
                className={`grid origin-top overflow-hidden rounded-3xl border border-border bg-surface shadow-lg will-change-transform md:min-h-[26rem] ${media ? 'md:grid-cols-2' : ''}`}
              >
                {media && (
                  <div className="flex flex-col border-b border-border bg-surface-tint md:border-r md:border-b-0">
                    <div className="flex flex-1 items-center">{media.node}</div>
                    <p className="border-t border-border bg-surface px-6 py-2 text-xs text-muted">
                      {media.caption}
                    </p>
                  </div>
                )}
                <div className="flex flex-col p-6 sm:p-8 lg:p-10">
                  <p className="font-display text-sm font-semibold text-muted">
                    <span className="text-primary">{String(i + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true"> / </span>
                    <span className="sr-only"> of </span>
                    {String(aiServices.length).padStart(2, '0')}
                  </p>
                  <div className="mt-4 flex items-center gap-4">
                    <div
                      className={`flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${ACCENTS[i % ACCENTS.length]}`}
                    >
                      <Icon aria-hidden="true" className="size-6" />
                    </div>
                    <div>
                      <h3 id={`${s.id}-title`} className="text-2xl font-bold">
                        {s.title}
                      </h3>
                      <p className="text-sm font-medium text-primary">{s.audience}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-muted">{s.summary}</p>
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${s.title} includes`}>
                    {s.tags.map((t) => (
                      <li
                        key={t}
                        className="rounded-full bg-surface-tint px-3 py-1 text-sm font-medium text-heading"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                    <a
                      href="#contact"
                      onClick={() => setService(serviceInterest(s.id))}
                      className={buttonClass('outline')}
                    >
                      Enquire about {s.title.replace('AI ', '').toLowerCase()}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </a>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
        {/* Lets the last card rest in place for a moment before the section scrolls on. */}
        <li aria-hidden="true" role="presentation" className="hidden h-[25vh] md:block" />
      </ol>
    </Section>
  );
}
