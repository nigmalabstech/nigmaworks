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

function Mark() {
  return (
    <>
      <path
        d="M100 100 138 100C138 106 130 110 130 118 130 127 140 130 150 130 160 130 170 127 170 118 170 110 162 106 162 100L200 100 200 200 100 200 100 162C94 162 90 170 82 170 73 170 70 160 70 150 70 140 73 130 82 130 90 130 94 138 100 138L100 100Z"
        fill="#E7E9FA"
      />
      <path
        d="M0 0 100 0 100 38C106 38 110 30 118 30 127 30 130 40 130 50 130 60 127 70 118 70 110 70 106 62 100 62L100 100 62 100C62 94 70 90 70 82 70 73 60 70 50 70 40 70 30 73 30 82 30 90 38 94 38 100L0 100 0 0Z"
        fill="#232770"
      />
      <path
        d="M100 0 200 0 200 100 162 100C162 106 170 110 170 118 170 127 160 130 150 130 140 130 130 127 130 118 130 110 138 106 138 100L100 100 100 62C106 62 110 70 118 70 127 70 130 60 130 50 130 40 127 30 118 30 110 30 106 38 100 38L100 0Z"
        fill="#3F45B0"
      />
      <path
        d="M0 100 38 100C38 94 30 90 30 82 30 73 40 70 50 70 60 70 70 73 70 82 70 90 62 94 62 100L100 100 100 138C94 138 90 130 82 130 73 130 70 140 70 150 70 160 73 170 82 170 90 170 94 162 100 162L100 200 0 200 0 100Z"
        fill="#6B73DC"
      />
      <g transform="matrix(0.978148 0.207912 -0.207912 0.978148 86.4646 20.0911)">
        <path
          d="M100 100 138 100C138 106 130 110 130 118 130 127 140 130 150 130 160 130 170 127 170 118 170 110 162 106 162 100L200 100 200 200 100 200 100 162C94 162 90 170 82 170 73 170 70 160 70 150 70 140 73 130 82 130 90 130 94 138 100 138L100 100Z"
          fill="#FFB000"
        />
      </g>
    </>
  );
}

export function Logo({ variant = 'full', className, title = 'NigmaWorks' }: LogoProps) {
  const viewBox = variant === 'full' ? '-14 -14 700 300' : '-14 -14 300 300';
  const a11y = title
    ? { role: 'img' as const, 'aria-label': title }
    : { 'aria-hidden': true as const };

  return (
    <svg viewBox={viewBox} xmlns="http://www.w3.org/2000/svg" className={className} {...a11y}>
      <Mark />
      {variant === 'full' && (
        <>
          <g
            stroke="var(--logo-word)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            transform="matrix(1.55 0 0 1.55 330 76)"
          >
            <path d="M0 44 0 0 34 44 34 0" />
            <path d="M0 0 0 44" transform="translate(50 0)" />
            <path
              d="M36 11C32 4 26 0 19 0 8 0 0 9 0 22 0 35 8 44 19 44 30 44 37 38 37 26L20 26"
              transform="translate(66 0)"
            />
            <path d="M0 44 0 0 22 28 44 0 44 44" transform="translate(119 0)" />
            <path d="M0 44 19 0 38 44M7 30 31 30" transform="translate(179 0)" />
          </g>
          <g
            stroke="var(--logo-word-2)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            transform="matrix(0.82 0 0 0.82 330 178.2)"
          >
            <path d="M0 0 14 44 28 12 42 44 56 0" />
            <path
              d="M19 0C8 0 0 9 0 22 0 35 8 44 19 44 30 44 38 35 38 22 38 9 30 0 19 0Z"
              transform="translate(110.05 0)"
            />
            <path
              d="M0 44 0 0 20 0C29 0 33 6 33 13 33 21 28 26 19 26L0 26M17 26 34 44"
              transform="translate(202.09 0)"
            />
            <path d="M0 0 0 44M33 0 0 26M12 16 34 44" transform="translate(290.14 0)" />
            <path
              d="M30 9C27 3 22 0 16 0 8 0 3 5 3 11 3 18 9 21 16 22 24 23 31 26 31 33 31 40 25 44 16 44 9 44 3 41 1 34"
              transform="translate(378.18 0)"
            />
          </g>
        </>
      )}
    </svg>
  );
}
