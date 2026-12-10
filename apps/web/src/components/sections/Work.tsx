import { ArrowRight } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { Reveal } from '@/components/ui/Reveal';
import { ButtonLink } from '@/components/ui/Button';
import { FilmLightbox } from '@/components/media/FilmLightbox';
import { Fitstyle } from './Fitstyle';
import foodTruckVideo from '@/assets/showcase/food-truck.mp4';
import foodTruckPoster from '@/assets/showcase/food-truck-poster.jpg?w=960&format=webp&imagetools';

function Tags({ tags, label }: { tags: string[]; label: string }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label={label}>
      {tags.map((t) => (
        <li
          key={t}
          className="rounded-full bg-surface-tint px-3 py-1 text-sm font-medium text-heading"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Real projects first: the strongest proof a young studio has. Only add real work here. */
export function Work({ fitstyleUrl }: { fitstyleUrl: string }) {
  return (
    <Section
      id="work"
      eyebrow="Selected work"
      title="Things we've built"
      intro="Real projects from our team, from a fashion app to a film made end to end with AI."
    >
      <div className="space-y-6">
        <Fitstyle url={fitstyleUrl} />

        <div className="grid gap-6 md:grid-cols-2">
          <Reveal className="h-full">
            <article
              aria-labelledby="film-title"
              className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-sm"
            >
              <FilmLightbox
                src={foodTruckVideo}
                poster={foodTruckPoster}
                title="Festive food truck film"
                description="AI-generated cartoon short made by the NigmaWorks team: a food truck cook serves Santa a burger on a snowy street, as a puppy watches and fireworks light up the night sky."
              />
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <p className="text-sm font-semibold tracking-[0.2em] text-primary uppercase">
                  AI video
                </p>
                <h3 id="film-title" className="mt-2 text-2xl font-bold">
                  Festive food truck film
                </h3>
                <p className="mt-3 text-muted">
                  A 14-second animated short with characters, sound and a story, produced end to end
                  by our team with AI.
                </p>
                <Tags
                  label="Film includes"
                  tags={['Animation', 'Characters', 'Sound', 'AI video']}
                />
              </div>
            </article>
          </Reveal>

          <Reveal className="h-full">
            <article
              aria-labelledby="next-title"
              className="flex h-full flex-col justify-between gap-8 rounded-3xl border-2 border-dashed border-border p-6 sm:p-8"
            >
              <div>
                <p className="text-sm font-semibold tracking-[0.2em] text-primary uppercase">
                  Your project
                </p>
                <h3 id="next-title" className="mt-2 text-2xl font-bold">
                  This space is waiting for your idea
                </h3>
                <p className="mt-3 text-muted">
                  An app, a website, an AI model or a video campaign. Tell us what you want to build
                  and we'll show you how we'd approach it.
                </p>
              </div>
              <div>
                <ButtonLink href="#contact">
                  Start a project <ArrowRight aria-hidden="true" className="size-4" />
                </ButtonLink>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
