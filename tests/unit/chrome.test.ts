import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Mark from '../../src/components/Mark.astro';
import SiteFooter from '../../src/components/SiteFooter.astro';
import SiteHeader from '../../src/components/SiteHeader.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('SiteHeader', () => {
  it('links the four sections in order', async () => {
    const html = await container.renderToString(SiteHeader, { request: new Request('https://umbreonics.com/') });
    const hrefs = [...html.matchAll(/<li[^>]*><a href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(['/services/', '/how-it-works/', '/about/', '/contact/']);
  });

  it('marks the current section', async () => {
    const html = await container.renderToString(SiteHeader, { request: new Request('https://umbreonics.com/about/') });
    expect(html).toMatch(/<a href="\/about\/" aria-current="page"[^>]*>About<\/a>/);
    expect(html).not.toMatch(/href="\/services\/" aria-current/);
  });

  it('offers "Book a demo" by email', async () => {
    const html = await container.renderToString(SiteHeader, { request: new Request('https://umbreonics.com/') });
    expect(html).toMatch(/href="mailto:contact@umbreonics\.com\?subject=Demo%20request"[^>]*>Book a demo</);
  });
});

describe('SiteFooter', () => {
  it('names the company and links the address and the privacy page', async () => {
    const html = await container.renderToString(SiteFooter);
    expect(html).toContain('Umbreonics LLC · Florence, SC');
    expect(html).toContain('href="mailto:contact@umbreonics.com"');
    expect(html).toContain('href="/privacy/"');
  });
});

describe('Mark', () => {
  it('is decorative and sized', async () => {
    const html = await container.renderToString(Mark, { props: { size: 22 } });
    expect(html).toMatch(/<svg[^>]*width="22"[^>]*height="22"[^>]*aria-hidden="true"/);
  });
});
