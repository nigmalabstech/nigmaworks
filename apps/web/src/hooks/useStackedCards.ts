import { useEffect, useRef } from 'react';

const DESKTOP = '(min-width: 768px)';
const REDUCED = '(prefers-reduced-motion: reduce)';

/**
 * Scroll-stacking effect for a list of sticky cards. As the next card slides up over the
 * current one, the current card shrinks and dims slightly, so it reads as going "behind".
 * Desktop only (on phones the cards simply follow each other), and skipped under reduced motion.
 *
 * Attach `itemRef(i)` to each sticky wrapper and `cardRef(i)` to the card inside it.
 */
export function useStackedCards(count: number) {
  const items = useRef<(HTMLElement | null)[]>([]);
  const cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP);
    const reduced = window.matchMedia(REDUCED);
    let frame = 0;

    const reset = () => {
      cards.current.forEach((c) => {
        if (c) {
          c.style.transform = '';
          c.style.filter = '';
        }
      });
    };

    const update = () => {
      frame = 0;
      if (!desktop.matches || reduced.matches) return reset();
      for (let i = 0; i < count - 1; i++) {
        const next = items.current[i + 1];
        const card = cards.current[i];
        if (!next || !card) continue;
        const stickTop = parseFloat(getComputedStyle(next).top) || 0;
        const distance = next.getBoundingClientRect().top - stickTop;
        const progress = Math.min(1, Math.max(0, 1 - distance / (window.innerHeight * 0.7)));
        card.style.transform = `scale(${1 - 0.06 * progress})`;
        card.style.filter = `brightness(${1 - 0.2 * progress})`;
        // A fully covered card should not keep playing media out of sight; resume it when
        // uncovered, but only if we were the ones who paused it (never override the visitor).
        const video = card.querySelector('video');
        if (video && progress >= 1 && !video.paused) {
          video.dataset.stackPaused = 'true';
          video.pause();
        } else if (video && progress < 0.9 && video.dataset.stackPaused) {
          delete video.dataset.stackPaused;
          video.play().catch(() => {});
        }
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    desktop.addEventListener('change', onScroll);
    reduced.addEventListener('change', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      desktop.removeEventListener('change', onScroll);
      reduced.removeEventListener('change', onScroll);
    };
  }, [count]);

  return {
    itemRef: (i: number) => (el: HTMLElement | null) => {
      items.current[i] = el;
    },
    cardRef: (i: number) => (el: HTMLElement | null) => {
      cards.current[i] = el;
    },
  };
}
