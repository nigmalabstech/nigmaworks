import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  FINAL_PIECE,
  FULL_VIEWBOX,
  NIGMA_LETTERS,
  NIGMA_TRANSFORM,
  PIECES,
  WORKS_LETTERS,
  WORKS_TRANSFORM,
} from './logoPaths';
import { useClientValue } from '@/hooks/useClientValue';

/** Where each square piece flies in from (logo units, degrees). */
const ENTRANCES: Record<(typeof PIECES)[number]['id'], { x: number; y: number; r: number }> = {
  'top-left': { x: -110, y: -80, r: -28 },
  'top-right': { x: 100, y: -90, r: 22 },
  'bottom-left': { x: -120, y: 90, r: 20 },
  'bottom-right': { x: 90, y: 110, r: -24 },
};

/** Sparks thrown out when the final piece lands, in brand colours. */
const SPARKS = [
  { dx: 0, dy: -70, fill: 'var(--brand-sun-300)' },
  { dx: 50, dy: -50, fill: 'var(--brand-mint-400)' },
  { dx: 72, dy: 0, fill: 'var(--brand-magenta-600)' },
  { dx: 50, dy: 52, fill: 'var(--brand-indigo-400)' },
  { dx: 0, dy: 74, fill: 'var(--brand-peach-300)' },
  { dx: -50, dy: 50, fill: 'var(--brand-sun-300)' },
  { dx: -72, dy: 0, fill: 'var(--brand-mint-400)' },
  { dx: -50, dy: -52, fill: 'var(--brand-magenta-600)' },
];

const STROKE = {
  strokeWidth: 8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
};

type Phase = 'static' | 'waiting' | 'playing';

function reducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * The full NigmaWorks logo, assembling itself the first time it scrolls into view: the four
 * pieces snap together, then the amber piece drops in last with a little squash, a ring and
 * sparks. Pressing it plays the animation again. With reduced motion (or no
 * IntersectionObserver) it is simply shown complete. Keyframes live in styles/index.css
 * (`flogo-*`).
 */
export function AnimatedLogo({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [playPhase, setPhase] = useState<Exclude<Phase, 'static'>>('waiting');
  // Prerendered as 'waiting' (hidden only once JS runs); static when it can't or shouldn't move.
  const staticLogo = useClientValue(
    () => typeof IntersectionObserver === 'undefined' || reducedMotion(),
    false,
  );
  const phase: Phase = staticLogo ? 'static' : playPhase;
  const [run, setRun] = useState(0);
  const vibrateTimer = useRef<number>(undefined);

  useEffect(() => {
    if (phase !== 'waiting' || !ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPhase('playing');
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [phase]);

  useEffect(() => () => window.clearTimeout(vibrateTimer.current), []);

  const replay = () => {
    if (reducedMotion()) return;
    setPhase('playing');
    setRun((n) => n + 1); // remounts the SVG so every animation restarts
    // A tiny haptic "click" as the last piece lands (Android only; ignored elsewhere).
    window.clearTimeout(vibrateTimer.current);
    vibrateTimer.current = window.setTimeout(() => navigator.vibrate?.(18), 2000);
  };

  const animated = phase !== 'static';
  const stateClass = phase === 'waiting' ? 'flogo-wait' : phase === 'playing' ? 'flogo-play' : '';

  return (
    <button
      ref={ref}
      type="button"
      onClick={replay}
      aria-label="NigmaWorks. Play the logo animation again"
      className={`group block w-full cursor-pointer rounded-3xl ${className}`}
    >
      <svg
        key={run}
        viewBox={FULL_VIEWBOX}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`block h-auto w-full overflow-visible ${stateClass}`}
      >
        <g className={animated ? 'flogo-thunk' : undefined}>
          {PIECES.map((p, i) => {
            const e = ENTRANCES[p.id];
            const style = {
              '--fx': `${e.x}px`,
              '--fy': `${e.y}px`,
              '--fr': `${e.r}deg`,
              animationDelay: `${i * 0.16}s`,
            } as CSSProperties;
            return (
              <g key={p.id} className={animated ? 'flogo-piece' : undefined} style={style}>
                <path d={p.d} fill={p.fill} />
              </g>
            );
          })}
        </g>

        {/* Final piece: the outer group animates, the inner keeps the logo's tilt. */}
        <g className={animated ? 'flogo-final' : undefined}>
          <path d={FINAL_PIECE.d} fill={FINAL_PIECE.fill} transform={FINAL_PIECE.transform} />
        </g>

        {animated && (
          <g transform={`translate(${FINAL_PIECE.center.x} ${FINAL_PIECE.center.y})`}>
            <circle
              r="28"
              fill="none"
              stroke="var(--brand-amber-500)"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
              className="flogo-ring"
            />
            {SPARKS.map((s, i) => (
              <rect
                key={i}
                x="-6"
                y="-6"
                width="12"
                height="12"
                rx={i % 2 ? 6 : 2}
                fill={s.fill}
                className="flogo-spark"
                style={{ '--dx': `${s.dx}px`, '--dy': `${s.dy}px` } as CSSProperties}
              />
            ))}
          </g>
        )}

        <g stroke="var(--logo-word)" transform={NIGMA_TRANSFORM} {...STROKE}>
          {NIGMA_LETTERS.map((l, i) => (
            <g
              key={i}
              className={animated ? 'flogo-letter' : undefined}
              style={{ animationDelay: `${2.05 + i * 0.06}s` }}
            >
              <path d={l.d} transform={'transform' in l ? l.transform : undefined} />
            </g>
          ))}
        </g>
        <g stroke="var(--logo-word-2)" transform={WORKS_TRANSFORM} {...STROKE}>
          {WORKS_LETTERS.map((l, i) => (
            <g
              key={i}
              className={animated ? 'flogo-letter' : undefined}
              style={{ animationDelay: `${2.4 + i * 0.06}s` }}
            >
              <path d={l.d} transform={'transform' in l ? l.transform : undefined} />
            </g>
          ))}
        </g>
      </svg>
    </button>
  );
}
