import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface ShowcaseVideoProps {
  src: string;
  poster: string;
  /** Describes the video for people who cannot see it. */
  label: string;
  className?: string;
}

/** True when the visitor asked for less motion or less data. */
function prefersNoAutoplay(): boolean {
  if (typeof window === 'undefined') return true;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const saveData =
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ??
    false;
  return reducedMotion || saveData;
}

/**
 * Portfolio video. Nothing downloads until it scrolls into view. It then plays muted on a loop,
 * unless the visitor prefers reduced motion or has Data Saver on, in which case it waits for a
 * tap. Play/pause and sound buttons are always visible (WCAG 2.2.2 Pause, Stop, Hide).
 */
export function ShowcaseVideo({ src, poster, label, className = '' }: ShowcaseVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const userPaused = useRef(false);

  // Load (and maybe autoplay) only while the video is on screen.
  useEffect(() => {
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (inView && !userPaused.current && !prefersNoAutoplay()) {
      el.play().catch(() => {
        /* autoplay blocked: the play button still works */
      });
    } else if (!inView && !el.paused) {
      el.pause();
    }
  }, [inView]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      userPaused.current = false;
      el.play().catch(() => {});
    } else {
      userPaused.current = true;
      el.pause();
    }
  };

  const toggleSound = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
    if (!el.muted && el.paused) {
      userPaused.current = false;
      el.play().catch(() => {});
    }
  };

  const controlClass =
    'flex size-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors hover:bg-black/80 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white';

  return (
    <figure className={`relative overflow-hidden bg-black ${className}`}>
      <video
        ref={videoRef}
        src={inView || playing ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={togglePlay}
        className="size-full cursor-pointer object-cover"
      />
      <div className="absolute right-3 bottom-3 flex gap-2">
        <button type="button" onClick={togglePlay} className={controlClass}>
          {playing ? (
            <Pause aria-hidden="true" className="size-5" />
          ) : (
            <Play aria-hidden="true" className="size-5" />
          )}
          <span className="sr-only">{playing ? 'Pause video' : 'Play video'}</span>
        </button>
        <button type="button" onClick={toggleSound} aria-pressed={!muted} className={controlClass}>
          {muted ? (
            <VolumeX aria-hidden="true" className="size-5" />
          ) : (
            <Volume2 aria-hidden="true" className="size-5" />
          )}
          <span className="sr-only">Sound</span>
        </button>
      </div>
    </figure>
  );
}
