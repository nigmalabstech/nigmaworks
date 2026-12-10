// @vitest-environment node
import { headTags, render } from './entry-server';

describe('prerendered home page', () => {
  it('renders the real content with no inline scripts and nothing hidden away', async () => {
    const html = await render('/');
    expect(html).toContain('We build what your');
    expect(html).toContain('id="contact-name"'); // the lazily loaded form is rendered in place
    expect(html).not.toContain('<script'); // the CSP allows only the theme script
    expect(html).not.toContain('<template');
    // Scroll-in content starts visible; it is hidden only once JavaScript runs ([data-js]).
    expect(html).not.toMatch(/opacity-0/);
  }, 30_000);
});

describe('head tags', () => {
  it('uses absolute links when the site address is known', () => {
    const tags = headTags('https://example.com');
    expect(tags).toContain('<link rel="canonical" href="https://example.com/" />');
    expect(tags).toContain('content="https://example.com/og-image.png"');
    const json = tags.match(/<script type="application\/ld\+json">(.*)<\/script>/)?.[1];
    expect(JSON.parse(json!)).toMatchObject({
      '@type': 'Organization',
      name: 'NigmaWorks',
      url: 'https://example.com/',
      email: 'nigmalabstech@gmail.com',
    });
  });

  it('leaves out the canonical link without an address', () => {
    const tags = headTags(undefined);
    expect(tags).not.toContain('canonical');
    expect(tags).toContain('content="/og-image.png"');
  });
});
