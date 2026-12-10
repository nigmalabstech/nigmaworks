// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Guards WCAG 2.2 AA contrast for every semantic text/background pair, in both themes.
 * If you change a token in index.css and this fails, pick a colour that passes.
 */
type Theme = 'light' | 'dark';

function token(name: string, theme: Theme): string {
  const re = new RegExp(`--${name}:\\s*([^;]+);`);
  const raw = css.match(re)?.[1]?.trim();
  if (!raw) throw new Error(`token --${name} not found`);
  const ld = raw.match(/^light-dark\(\s*(#[0-9a-f]{6})\s*,\s*(#[0-9a-f]{6})\s*\)$/i);
  if (ld) return (theme === 'light' ? ld[1] : ld[2])!;
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw;
  throw new Error(`token --${name} has unsupported value ${raw}`);
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5;
const UI = 3;

const css = readFileSync(fileURLToPath(new URL('./index.css', import.meta.url)), 'utf8');

const pairs: [fg: string, bg: string, min: number][] = [
  ['text', 'bg', TEXT],
  ['text', 'surface', TEXT],
  ['text', 'surface-tint', TEXT],
  ['heading', 'bg', TEXT],
  ['heading', 'surface', TEXT],
  ['heading', 'surface-tint', TEXT],
  ['muted', 'bg', TEXT],
  ['muted', 'surface', TEXT],
  ['muted', 'surface-tint', TEXT],
  ['link', 'bg', TEXT],
  ['link', 'surface', TEXT],
  ['primary', 'surface', TEXT],
  ['on-primary', 'primary', TEXT],
  ['on-primary', 'primary-hover', TEXT],
  ['on-secondary', 'secondary', TEXT],
  ['on-accent', 'accent', TEXT],
  ['on-whatsapp', 'whatsapp', TEXT],
  ['highlight', 'bg', TEXT],
  ['highlight', 'hero-from', TEXT],
  ['highlight', 'hero-to', TEXT],
  ['heading', 'hero-from', TEXT],
  ['muted', 'hero-from', TEXT],
  ['focus-ring', 'bg', UI],
  ['focus-ring', 'surface', UI],
  ['logo-word', 'bg', UI],
  ['logo-word-2', 'bg', UI],
];

describe.each<Theme>(['light', 'dark'])('%s theme contrast', (theme) => {
  it.each(pairs)('%s on %s ≥ %d:1', (fg, bg, min) => {
    const ratio = contrast(token(fg, theme), token(bg, theme));
    expect(
      ratio,
      `${fg} ${token(fg, theme)} on ${bg} ${token(bg, theme)} = ${ratio.toFixed(2)}`,
    ).toBeGreaterThanOrEqual(min);
  });
});
