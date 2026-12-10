import type { CSSProperties } from 'react';

/**
 * Animated illustration of model training: an image (computer vision) and a sentence (text
 * classification) flow into a neural network, signals pulse through it, the loss curve falls
 * and accuracy climbs. Pure SVG + CSS (keyframes in styles/index.css, `nn-*`), themed with
 * tokens. Under reduced motion the animations jump to their final, fully drawn state.
 */

const LAYERS: { x: number; ys: number[] }[] = [
  { x: 262, ys: [110, 160, 210, 260] },
  { x: 350, ys: [85, 135, 185, 235, 285] },
  { x: 438, ys: [135, 185, 235] },
];

type Edge = { x1: number; y1: number; x2: number; y2: number; key: string };

function layerEdges(): Edge[] {
  const edges: Edge[] = [];
  for (let l = 0; l < LAYERS.length - 1; l++) {
    const a = LAYERS[l]!;
    const b = LAYERS[l + 1]!;
    for (const y1 of a.ys)
      for (const y2 of b.ys) edges.push({ x1: a.x, y1, x2: b.x, y2, key: `${l}-${y1}-${y2}` });
  }
  return edges;
}

const EDGES = layerEdges();
const IN = LAYERS[0]!;
const OUT = LAYERS[LAYERS.length - 1]!;

/** Edges from the two input cards into the first layer, and from the output layer to the charts. */
const IO_EDGES: Edge[] = [
  ...IN.ys.map((y) => ({ x1: 188, y1: 95, x2: IN.x, y2: y, key: `img-${y}` })),
  ...IN.ys.map((y) => ({ x1: 188, y1: 255, x2: IN.x, y2: y, key: `txt-${y}` })),
  ...OUT.ys.map((y) => ({ x1: OUT.x, y1: y, x2: 476, y2: 115, key: `loss-${y}` })),
  ...OUT.ys.map((y) => ({ x1: OUT.x, y1: y, x2: 476, y2: 262, key: `acc-${y}` })),
];

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

export function ModelTrainingAnimation({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 360"
      className={className}
      role="img"
      aria-label="Animated illustration of AI model training: an image and a sentence flow into a neural network, the loss curve falls and accuracy rises to 97 percent."
    >
      <rect width="640" height="360" fill="var(--surface-tint)" />

      {/* Wires */}
      <g stroke="var(--border)" strokeWidth="1.5">
        {[...IO_EDGES, ...EDGES].map((e) => (
          <line key={e.key} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} />
        ))}
      </g>
      {/* Signals travelling along the wires */}
      <g stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" opacity="0.85">
        {[...IO_EDGES, ...EDGES]
          .filter((_, i) => i % 3 === 0)
          .map((e, i) => (
            <line
              key={e.key}
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              className="nn-signal"
              style={delay((i % 7) * -0.23)}
            />
          ))}
      </g>

      {/* Neurons */}
      {LAYERS.map((layer, l) =>
        layer.ys.map((y, i) => (
          <circle
            key={`${l}-${y}`}
            cx={layer.x}
            cy={y}
            r="11"
            fill={l === 1 ? 'var(--primary)' : 'var(--surface)'}
            stroke="var(--primary)"
            strokeWidth="3"
            className="nn-node"
            style={delay(l * 0.35 + i * 0.12)}
          />
        )),
      )}

      {/* Input 1: image with an object detection box (computer vision) */}
      <g>
        <rect
          x="36"
          y="36"
          width="152"
          height="118"
          rx="14"
          fill="var(--surface)"
          stroke="var(--border)"
        />
        <rect x="46" y="46" width="132" height="98" rx="8" fill="var(--brand-sky-200)" />
        <circle cx="152" cy="68" r="11" fill="var(--brand-sun-300)" />
        <path d="M46 144 L92 92 L118 120 L136 104 L178 144Z" fill="var(--brand-mint-400)" />
        <path d="M78 108 L92 92 L104 105Z" fill="#ffffff" opacity="0.8" />
        <g className="nn-scan">
          <rect
            x="64"
            y="82"
            width="80"
            height="58"
            rx="4"
            fill="none"
            stroke="var(--brand-amber-500)"
            strokeWidth="3"
          />
        </g>
        <g className="nn-pop">
          <rect x="64" y="64" width="74" height="18" rx="4" fill="var(--brand-amber-500)" />
          <text
            x="70"
            y="77"
            fontSize="11"
            fontWeight="700"
            fontFamily="Inter Variable, sans-serif"
            fill="#232770"
          >
            hill · 97%
          </text>
        </g>
      </g>

      {/* Input 2: sentence being classified (text / LLM) */}
      <g>
        <rect
          x="36"
          y="196"
          width="152"
          height="118"
          rx="14"
          fill="var(--surface)"
          stroke="var(--border)"
        />
        <rect x="52" y="214" width="120" height="8" rx="4" fill="var(--border)" />
        <rect x="52" y="230" width="96" height="8" rx="4" fill="var(--border)" />
        <rect x="52" y="246" width="110" height="8" rx="4" fill="var(--border)" />
        <rect
          x="52"
          y="244"
          width="58"
          height="12"
          rx="4"
          fill="var(--brand-sun-300)"
          opacity="0.8"
          className="nn-sweep"
        />
        <rect x="52" y="262" width="78" height="8" rx="4" fill="var(--border)" />
        <g className="nn-pop" style={delay(0.6)}>
          <rect x="52" y="282" width="78" height="20" rx="10" fill="var(--brand-mint-400)" />
          <text
            x="62"
            y="296"
            fontSize="11"
            fontWeight="700"
            fontFamily="Inter Variable, sans-serif"
            fill="#232770"
          >
            ✓ positive
          </text>
        </g>
      </g>

      {/* Output 1: loss curve falling */}
      <g>
        <rect
          x="476"
          y="36"
          width="130"
          height="150"
          rx="14"
          fill="var(--surface)"
          stroke="var(--border)"
        />
        <text
          x="490"
          y="60"
          fontSize="12"
          fontWeight="700"
          fontFamily="Inter Variable, sans-serif"
          fill="var(--heading)"
        >
          Loss
        </text>
        <path d="M492 72 L492 168 L592 168" fill="none" stroke="var(--border)" strokeWidth="2" />
        <path
          d="M496 78 C512 128 522 140 540 150 C558 158 574 160 590 161"
          fill="none"
          stroke="var(--secondary)"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={1}
          className="nn-draw"
        />
      </g>

      {/* Output 2: accuracy rising */}
      <g>
        <rect
          x="476"
          y="206"
          width="130"
          height="118"
          rx="14"
          fill="var(--surface)"
          stroke="var(--border)"
        />
        <text
          x="490"
          y="230"
          fontSize="12"
          fontWeight="700"
          fontFamily="Inter Variable, sans-serif"
          fill="var(--heading)"
        >
          Accuracy
        </text>
        <text
          x="490"
          y="268"
          fontSize="28"
          fontWeight="800"
          fontFamily="Lexend Variable, sans-serif"
          fill="var(--primary)"
        >
          97%
        </text>
        <rect x="490" y="290" width="102" height="10" rx="5" fill="var(--border)" />
        <rect
          x="490"
          y="290"
          width="99"
          height="10"
          rx="5"
          fill="var(--brand-mint-400)"
          className="nn-fill"
        />
      </g>
    </svg>
  );
}
