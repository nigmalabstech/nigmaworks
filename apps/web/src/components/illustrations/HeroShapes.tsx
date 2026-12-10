/** The geometric "building blocks" composition from the NigmaWorks poster. Decorative. */
export function HeroShapes({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 350" className={className} aria-hidden="true" focusable="false">
      <rect x="10" y="40" width="125" height="130" fill="var(--brand-mint-400)" />
      <rect x="10" y="170" width="125" height="170" fill="var(--brand-peach-300)" />
      <path d="M140 340 L205 268 L270 340 Z" fill="var(--brand-magenta-600)" />
      <path d="M275 340 L275 205 A125 125 0 0 1 400 340 Z" fill="var(--brand-magenta-600)" />
      <g className="origin-center animate-float-slow [transform-box:fill-box]">
        <circle cx="205" cy="200" r="68" fill="var(--brand-mint-400)" />
      </g>
      <g
        className="origin-center animate-float [--float-rotate:12deg] [transform-box:fill-box]"
        style={{ transform: 'rotate(12deg)' }}
      >
        <rect x="190" y="12" width="115" height="115" fill="var(--brand-sun-300)" />
      </g>
    </svg>
  );
}
