// Build step: writes the home page as finished HTML so it shows before JavaScript loads and
// search engines and link previews can read it. Runs after `vite build` and `vite build --ssr`.
//   dist/index.html   the prerendered home page, with link-preview tags and structured data
//   dist/app.html     the empty shell for every other route (/admin, 404s), kept out of search
//   dist/sitemap.xml  and a Sitemap line in robots.txt, when SITE_URL is set
// Set SITE_URL to the live address (e.g. SITE_URL=https://example.com) for production builds.
import { createHash } from 'node:crypto';
import { appendFile, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist`;
const serverDir = `${root}dist-server`;

const shell = await readFile(`${dist}/index.html`, 'utf8');
const marker = '<div id="root"></div>';
if (!shell.includes(marker)) throw new Error(`index.html has no ${marker}`);

const siteUrl = process.env.SITE_URL?.replace(/\/+$/, '') || undefined;
if (siteUrl && !/^https?:\/\/[^/]+$/.test(siteUrl))
  throw new Error(`SITE_URL is not a site address: ${siteUrl}`);

const { render, headTags } = await import(`${serverDir}/entry-server.js`);
const html = await render('/');

// Every file the prerendered HTML points at must exist in the client build.
const assetRefs = [...html.matchAll(/["' ,](\/assets\/[^"' ,)]+)/g)].map((m) => m[1]);
const missing = [];
for (const ref of new Set(assetRefs)) {
  try {
    await readFile(`${dist}${ref}`);
  } catch {
    missing.push(ref);
  }
}
if (missing.length)
  throw new Error(`Prerendered HTML points at missing files:\n${missing.join('\n')}`);

const headEnd = '  </head>';
if (!shell.includes(headEnd)) throw new Error('index.html has no closing </head>');

// Content Security Policy: only this site's own files may run, plus the one inline script
// (the theme script in index.html), allowed by its hash so it can't be swapped for another.
const inline = [...shell.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
if (inline.length !== 1)
  throw new Error(`Expected 1 inline script in index.html, found ${inline.length}`);
const scriptHash = createHash('sha256').update(inline[0]).digest('base64');
const csp = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${scriptHash}'`,
  "style-src 'self' 'unsafe-inline'", // React style attributes
  "img-src 'self' data:",
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');
const withCsp = (html) =>
  html.replace(
    '<meta charset="UTF-8" />',
    `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
  );

await writeFile(
  `${dist}/app.html`,
  withCsp(shell).replace(headEnd, `    <meta name="robots" content="noindex" />\n${headEnd}`),
);
await writeFile(
  `${dist}/index.html`,
  withCsp(shell)
    .replace(headEnd, `    ${headTags(siteUrl)}\n${headEnd}`)
    .replace(marker, `<div id="root">${html}</div>`),
);

if (siteUrl) {
  const today = new Date().toISOString().slice(0, 10);
  await writeFile(
    `${dist}/sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`,
  );
  await appendFile(`${dist}/robots.txt`, `\nSitemap: ${siteUrl}/sitemap.xml\n`);
} else {
  console.warn(
    'SITE_URL is not set: no sitemap, canonical link or absolute preview image. Set it for production.',
  );
}
await rm(serverDir, { recursive: true, force: true });
console.log(
  `Prerendered / (${(html.length / 1024).toFixed(1)} KB of HTML, ${assetRefs.length} asset links checked)`,
);
