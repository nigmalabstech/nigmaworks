import { useId } from 'react';
import fitstyleScreen from '@/assets/fitstyle/fitstyle-discover.png?w=440&format=webp&imagetools';

/**
 * Flat vector illustration: a woman holding a phone in front of her, the phone showing the
 * Fitstyle app, with fashion graphics floating around. The screen is a real <image>, so a new
 * screenshot can be dropped in without redrawing the art.
 */

const SKIN = '#8a5233';
const SKIN_SHADE = '#6f3f26';
const HAIR = '#1d1630';
const TOP = '#3f45b0';
const TOP_SHADE = '#323894';
const FITSTYLE = '#ff5a1f';

function Chip({ x, y, label, w }: { x: number; y: number; label: string; w: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height="34" rx="17" fill="#ffffff" stroke="#e3e5f5" />
      <circle cx="17" cy="17" r="5" fill={FITSTYLE} />
      <text
        x="29"
        y="22"
        fontFamily="Inter Variable, sans-serif"
        fontSize="14"
        fontWeight="600"
        fill="#232770"
      >
        {label}
      </text>
    </g>
  );
}

function Sparkle({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -14 C2 -4 4 -2 14 0 C4 2 2 4 0 14 C-2 4 -4 2 -14 0 C-4 -2 -2 -4 0 -14Z"
      fill={fill}
    />
  );
}

export function FitstyleHero({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  const screenClip = `fs-screen-${id}`;
  const backdropGrad = `fs-bg-${id}`;

  return (
    <svg
      viewBox="0 0 480 560"
      className={className}
      role="img"
      aria-label="Illustration of a woman holding up her phone, which shows the Fitstyle app's Discover feed of trending outfits, surrounded by fashion icons."
    >
      <defs>
        <linearGradient id={backdropGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd9c7" />
          <stop offset="1" stopColor="#ffb08f" />
        </linearGradient>
        <clipPath id={screenClip}>
          <rect x="168" y="214" width="144" height="292" rx="16" />
        </clipPath>
      </defs>

      {/* Backdrop */}
      <circle cx="240" cy="285" r="222" fill={`url(#${backdropGrad})`} />
      <rect
        x="350"
        y="70"
        width="70"
        height="70"
        rx="6"
        fill="var(--brand-sun-300)"
        transform="rotate(14 385 105)"
      />
      <circle cx="78" cy="400" r="34" fill="var(--brand-mint-400)" />

      {/* Hair (back) */}
      <path
        d="M162 150 C150 60 330 50 322 150 C330 210 345 260 350 320 C300 345 180 345 130 320 C138 260 155 210 162 150Z"
        fill={HAIR}
      />

      {/* Torso */}
      <path d="M78 560 C78 345 140 268 240 262 C340 268 402 345 402 560Z" fill={TOP} />
      <path
        d="M205 262 L240 320 L275 262 C262 258 250 256 240 256 C230 256 218 258 205 262Z"
        fill={SKIN}
      />
      <path
        d="M200 264 L240 330 L280 264"
        fill="none"
        stroke={TOP_SHADE}
        strokeWidth="8"
        strokeLinejoin="round"
      />

      {/* Neck */}
      <path d="M220 190 L260 190 L262 262 C250 272 230 272 218 262Z" fill={SKIN_SHADE} />

      {/* Head */}
      <ellipse cx="240" cy="148" rx="54" ry="62" fill={SKIN} />
      {/* Earrings */}
      <circle
        cx="186"
        cy="168"
        r="10"
        fill="none"
        stroke="var(--brand-amber-500)"
        strokeWidth="4"
      />
      <circle
        cx="294"
        cy="168"
        r="10"
        fill="none"
        stroke="var(--brand-amber-500)"
        strokeWidth="4"
      />
      {/* Hair (front) with a high bun */}
      <circle cx="240" cy="80" r="27" fill={HAIR} />
      <path
        d="M184 150 C176 92 210 78 242 80 C278 82 304 100 297 152 C288 118 262 104 238 108 C214 112 196 126 184 150Z"
        fill={HAIR}
      />
      {/* Face: eyes looking down at the phone, smile, blush */}
      <path
        d="M212 150 q10 7 20 0"
        fill="none"
        stroke={HAIR}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M248 150 q10 7 20 0"
        fill="none"
        stroke={HAIR}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse cx="208" cy="170" rx="9" ry="5" fill="#d9775a" opacity="0.5" />
      <ellipse cx="272" cy="170" rx="9" ry="5" fill="#d9775a" opacity="0.5" />
      <path
        d="M226 182 q14 12 28 0"
        fill="none"
        stroke="#4a2516"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Arms: sleeves down to the elbows, forearms up to the phone */}
      <path
        d="M128 318 C102 380 102 440 122 470"
        fill="none"
        stroke={TOP}
        strokeWidth="50"
        strokeLinecap="round"
      />
      <path
        d="M352 318 C378 380 378 440 358 470"
        fill="none"
        stroke={TOP}
        strokeWidth="50"
        strokeLinecap="round"
      />
      <path
        d="M122 470 C138 452 156 432 172 412"
        fill="none"
        stroke={SKIN}
        strokeWidth="34"
        strokeLinecap="round"
      />
      <path
        d="M358 470 C342 452 324 432 308 412"
        fill="none"
        stroke={SKIN}
        strokeWidth="34"
        strokeLinecap="round"
      />

      {/* Phone, tilted slightly toward the viewer */}
      <g transform="rotate(-5 240 360)">
        <rect x="158" y="204" width="164" height="312" rx="24" fill="#0f0f14" />
        <rect
          x="161"
          y="207"
          width="158"
          height="306"
          rx="22"
          fill="none"
          stroke="#2c2c36"
          strokeWidth="2"
        />
        <g clipPath={`url(#${screenClip})`}>
          <rect x="168" y="214" width="144" height="292" fill="#141414" />
          <image
            href={fitstyleScreen}
            x="168"
            y="214"
            width="144"
            height="292"
            preserveAspectRatio="xMidYMin slice"
          />
        </g>
        <rect x="222" y="220" width="36" height="8" rx="4" fill="#0f0f14" />
        {/* Fingers wrapping the edges */}
        <rect x="150" y="372" width="24" height="16" rx="8" fill={SKIN} />
        <rect x="150" y="392" width="22" height="16" rx="8" fill={SKIN} />
        <rect x="150" y="412" width="20" height="15" rx="7.5" fill={SKIN} />
        <rect x="306" y="366" width="24" height="16" rx="8" fill={SKIN} />
        <rect x="308" y="386" width="22" height="16" rx="8" fill={SKIN} />
        <rect x="310" y="406" width="20" height="15" rx="7.5" fill={SKIN} />
      </g>

      {/* Floating fashion graphics */}
      <g>
        {/* Hanger */}
        <g
          transform="translate(62 108)"
          fill="none"
          stroke="var(--logo-word)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M40 18 C40 8 52 6 52 16 C52 22 44 24 40 30 L0 54 L80 54 Z" />
        </g>
        {/* Sunglasses */}
        <g transform="translate(372 196)">
          <rect x="0" y="6" width="34" height="22" rx="10" fill="var(--logo-word)" />
          <rect x="44" y="6" width="34" height="22" rx="10" fill="var(--logo-word)" />
          <path d="M34 14 Q39 8 44 14" fill="none" stroke="var(--logo-word)" strokeWidth="4" />
          <path
            d="M6 12 L14 12"
            stroke="var(--brand-indigo-400)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M50 12 L58 12"
            stroke="var(--brand-indigo-400)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        {/* Price tag */}
        <g transform="translate(386 410) rotate(18)">
          <path d="M0 0 L42 0 L62 22 L42 44 L0 44 Z" fill="var(--brand-magenta-600)" />
          <circle cx="44" cy="22" r="5" fill="#ffffff" />
        </g>
        {/* Heart */}
        <path
          transform="translate(92 260)"
          d="M18 32 C-6 16 2 -4 18 6 C34 -4 42 16 18 32Z"
          fill={FITSTYLE}
        />
        <Chip x={18} y={312} w={116} label="Streetwear" />
        <Chip x={342} y={290} w={70} label="Y2K" />
        <Chip x={30} y={470} w={96} label="Vintage" />
        <Sparkle x={330} y={60} fill="#ffffff" />
        <Sparkle x={140} y={40} s={0.8} fill="var(--brand-amber-500)" />
        <Sparkle x={440} y={360} s={0.7} fill="#ffffff" />
      </g>
    </svg>
  );
}
