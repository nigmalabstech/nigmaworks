import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router';
import { AppProviders } from './AppProviders';
import { createQueryClient } from '@/lib/queryClient';
import { settings as fallbackSettings } from '@/content/site';
import { routes } from './routes';

/**
 * Renders a page to HTML at build time (scripts/prerender.mjs). Content comes from the copy
 * bundled with the site; the browser then hydrates it and swaps in live API content.
 */
export async function render(url: string): Promise<string> {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(new URL(url, 'http://localhost')));
  if (context instanceof Response) throw new Error(`Unexpected redirect while prerendering ${url}`);
  const router = createStaticRouter(handler.dataRoutes, context);

  const page = () => (
    <StrictMode>
      <AppProviders client={createQueryClient()}>
        <StaticRouterProvider router={router} context={context} hydrate={false} />
      </AppProviders>
    </StrictMode>
  );
  // The first pass loads lazy parts (the contact form). The second then renders them in place,
  // so the HTML needs no inline React scripts to slot them in (which the CSP would block).
  // Nothing streams here, so keep every finished block in place rather than split out.
  const options = { progressiveChunkSize: Number.POSITIVE_INFINITY };
  await prerender(page(), options);
  const { prelude } = await prerender(page(), options);
  const html = await new Response(prelude).text();
  if (html.includes('<script')) throw new Error(`Prerendered ${url} still contains inline scripts`);
  return html;
}

const TITLE = 'NigmaWorks — We build what your brand needs';
const DESCRIPTION =
  'NigmaWorks is a Nigerian software studio: AI video creation, AI model training, and web, mobile and desktop apps for brands, creators and businesses.';

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Link-preview tags and structured data for the home page. Absolute URLs (which previews and
 * search engines need) are written only when the site's address is known.
 */
export function headTags(siteUrl: string | undefined): string {
  const abs = (path: string) => (siteUrl ? new URL(path, siteUrl).href : path);
  const meta = (attr: 'name' | 'property', key: string, value: string) =>
    `<meta ${attr}="${key}" content="${escapeAttr(value)}" />`;

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'NigmaWorks',
    description: DESCRIPTION,
    slogan: 'You ask. We build.',
    ...(siteUrl && { url: abs('/'), logo: abs('/apple-touch-icon.png') }),
    email: fallbackSettings.contactEmail,
    telephone: fallbackSettings.phone,
    address: { '@type': 'PostalAddress', addressCountry: 'NG' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: fallbackSettings.contactEmail,
      telephone: fallbackSettings.phone,
      areaServed: 'Worldwide',
      availableLanguage: 'English',
    },
  };

  return [
    siteUrl && `<link rel="canonical" href="${abs('/')}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'NigmaWorks'),
    meta('property', 'og:title', TITLE),
    meta('property', 'og:description', DESCRIPTION),
    siteUrl && meta('property', 'og:url', abs('/')),
    meta('property', 'og:image', abs('/og-image.png')),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta(
      'property',
      'og:image:alt',
      'NigmaWorks logo with the line “We build what your brand needs” and colourful shapes',
    ),
    meta('property', 'og:locale', 'en_NG'),
    meta('name', 'twitter:card', 'summary_large_image'),
    // JSON in a script tag: "<" is escaped so the content can never close the tag.
    `<script type="application/ld+json">${JSON.stringify(organization).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');
}
