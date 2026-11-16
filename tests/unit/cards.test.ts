import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import ServiceCard from '../../src/components/ServiceCard.astro';
import StatusChip from '../../src/components/StatusChip.astro';
import { content } from '../../src/lib/content';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const launch = content.services[2];

describe('StatusChip', () => {
  it('shows the status line', async () => {
    const html = await container.renderToString(StatusChip);
    expect(html).toContain('Going live January 2027 · Taking five pilot businesses');
  });
});

describe('ServiceCard', () => {
  it('shows the kind, the name, what is included and a named quote link', async () => {
    const html = await container.renderToString(ServiceCard, { props: { service: launch } });
    expect(html).toContain('One-time');
    expect(html).toMatch(/<h3[^>]*>Launch Package<\/h3>/);
    expect(html).toContain('First three workflows built with you');
    expect(html).toContain('href="mailto:contact@umbreonics.com?subject=Quote%20request%3A%20Launch%20Package"');
    expect(html).toMatch(/Get a quote<span class="visually-hidden"[^>]*> for Launch Package<\/span>/);
    expect(html).not.toContain('Suits:');
  });

  it('uses the given heading level and says who it suits in the full version', async () => {
    const html = await container.renderToString(ServiceCard, { props: { service: launch, level: 'h2', full: true } });
    expect(html).toMatch(/<h2[^>]*>Launch Package<\/h2>/);
    expect(html).toContain('Suits:');
  });
});
