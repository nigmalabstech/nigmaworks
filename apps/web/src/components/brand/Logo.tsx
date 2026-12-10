import {
  FINAL_PIECE,
  FULL_VIEWBOX,
  MARK_VIEWBOX,
  NIGMA_LETTERS,
  NIGMA_TRANSFORM,
  PIECES,
  WORKS_LETTERS,
  WORKS_TRANSFORM,
} from './logoPaths';

/**
 * NigmaWorks logo, inlined from the official SVG so the wordmark can follow the theme.
 * The puzzle mark keeps its brand colours in both themes.
 */
interface LogoProps {
  /** `full` = mark + wordmark, `mark` = puzzle only. */
  variant?: 'full' | 'mark';
  className?: string;
  /** Accessible name. Pass an empty string when the logo sits inside a labelled link. */
  title?: string;
}

const STROKE = {
  strokeWidth: 8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
};

export function Logo({ variant = 'full', className, title = 'NigmaWorks' }: LogoProps) {
  const a11y = title
    ? { role: 'img' as const, 'aria-label': title }
    : { 'aria-hidden': true as const };

  return (
    <svg
      viewBox={variant === 'full' ? FULL_VIEWBOX : MARK_VIEWBOX}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...a11y}
    >
      {PIECES.map((p) => (
        <path key={p.id} d={p.d} fill={p.fill} />
      ))}
      <path d={FINAL_PIECE.d} fill={FINAL_PIECE.fill} transform={FINAL_PIECE.transform} />
      {variant === 'full' && (
        <>
          <g stroke="var(--logo-word)" transform={NIGMA_TRANSFORM} {...STROKE}>
            {NIGMA_LETTERS.map((l, i) => (
              <path key={i} d={l.d} transform={'transform' in l ? l.transform : undefined} />
            ))}
          </g>
          <g stroke="var(--logo-word-2)" transform={WORKS_TRANSFORM} {...STROKE}>
            {WORKS_LETTERS.map((l, i) => (
              <path key={i} d={l.d} transform={'transform' in l ? l.transform : undefined} />
            ))}
          </g>
        </>
      )}
    </svg>
  );
}
