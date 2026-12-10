import { useRef } from 'react';
import { Play, X } from 'lucide-react';

interface FilmLightboxProps {
  src: string;
  poster: string;
  title: string;
  /** Accessible description of the film. */
  description: string;
}

/**
 * Poster with a play button that opens the film in a modal player (native <dialog>: focus is
 * trapped, Esc closes). The video only downloads once opened, and plays with sound because
 * the visitor asked for it.
 */
export function FilmLightbox({ src, poster, title, description }: FilmLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const open = () => {
    dialogRef.current?.showModal();
    const v = videoRef.current;
    if (v) {
      if (!v.getAttribute('src')) v.src = src;
      v.play().catch(() => {});
    }
  };

  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="group relative block w-full overflow-hidden bg-black text-left"
      >
        <img
          src={poster}
          alt=""
          loading="lazy"
          className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-white/90 text-brand-indigo-900 shadow-lg transition-transform group-hover:scale-110 motion-reduce:transition-none">
            <Play aria-hidden="true" className="size-7 translate-x-0.5 fill-current" />
          </span>
        </span>
        <span className="sr-only">Play the film: {title}</span>
      </button>

      {/* Clicking the backdrop closes the player; keyboard users use Esc or the button. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialogRef}
        aria-label={title}
        onClick={(e) => e.target === dialogRef.current && close()}
        onClose={() => videoRef.current?.pause()}
        className="m-auto w-[min(64rem,92vw)] overflow-visible bg-transparent p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >
        <div className="relative">
          <button
            type="button"
            onClick={close}
            className="absolute -top-14 right-0 flex size-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X aria-hidden="true" className="size-6" />
            <span className="sr-only">Close video</span>
          </button>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption -- no dialogue to caption; described via aria-label */}
          <video
            ref={videoRef}
            poster={poster}
            controls
            playsInline
            preload="none"
            aria-label={description}
            className="aspect-video w-full rounded-2xl bg-black shadow-2xl"
          />
        </div>
      </dialog>
    </>
  );
}
