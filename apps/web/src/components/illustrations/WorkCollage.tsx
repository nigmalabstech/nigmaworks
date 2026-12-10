import { Play } from 'lucide-react';
import { HeroShapes } from './HeroShapes';
import filmPoster from '@/assets/showcase/food-truck-poster.jpg?w=720&format=webp&imagetools';
import fitstyleScreen from '@/assets/fitstyle/fitstyle-discover.png?w=320&format=webp&imagetools';

/**
 * Hero visual: real work (a still from the team's AI film and the Fitstyle app on a phone)
 * layered over the poster's building blocks. Both pieces link to the Work section.
 */
export function WorkCollage({ className = '' }: { className?: string }) {
  return (
    <div className={`relative aspect-[5/4] w-full ${className}`}>
      <HeroShapes className="absolute inset-0 m-auto h-full w-full opacity-90" />

      <a
        href="#work"
        className="group absolute top-[6%] left-0 w-[72%] -rotate-3 overflow-hidden rounded-2xl border-4 border-surface bg-surface no-underline shadow-xl transition-transform hover:-rotate-1 motion-reduce:transition-none"
      >
        <img
          src={filmPoster}
          alt="Still from our AI-made film: a food truck cook serving Santa on a snowy street"
          width={720}
          height={406}
          className="aspect-video w-full object-cover"
          fetchPriority="high"
        />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-sm font-semibold text-white backdrop-blur">
          <Play aria-hidden="true" className="size-3.5 fill-current" /> AI film by our team
        </span>
      </a>

      <a
        href="#work"
        className="absolute right-[2%] bottom-0 w-[34%] rotate-6 no-underline transition-transform hover:rotate-3 motion-reduce:transition-none"
      >
        <span className="block rounded-[1.6rem] bg-[#0f0f14] p-1.5 shadow-2xl">
          <img
            src={fitstyleScreen}
            alt="The Fitstyle app's Discover screen, an app we designed and built"
            width={320}
            height={652}
            className="aspect-[9/19] w-full rounded-[1.2rem] object-cover object-top"
          />
        </span>
        <span className="mt-3 flex justify-center">
          <span className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-heading shadow-md">
            Fitstyle app
          </span>
        </span>
      </a>
    </div>
  );
}
