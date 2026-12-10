import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useClientValue } from '@/hooks/useClientValue';

/**
 * Fades content up as it scrolls into view. The hidden starting state is CSS that applies only
 * once JavaScript runs (`[data-js]`), so prerendered HTML stays readable without it. Content is
 * shown at once when IntersectionObserver is missing; the reduced-motion rule removes the motion.
 */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const canObserve = useClientValue(() => typeof IntersectionObserver !== 'undefined', true);
  const shown = seen || !canObserve;

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return (
    <div ref={ref} data-shown={shown || undefined} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
