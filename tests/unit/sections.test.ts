import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Comparison from '../../src/components/Comparison.astro';
import ContactBand from '../../src/components/ContactBand.astro';
import FlowDiagram from '../../src/components/FlowDiagram.astro';
import PilotCallout from '../../src/components/PilotCallout.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('FlowDiagram', () => {
  it('shows the three stages in order and highlights the middle one', async () => {
    const html = await container.renderToString(FlowDiagram);
    const titles = [...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1]);
    expect(titles).toEqual(['From your business', 'Where the work happens', 'Back to your team']);
    expect(html.match(/flow__node--ours/g)).toHaveLength(1);
  });
});

describe('Comparison', () => {
  it('shows the three options with Umbreonics marked', async () => {
    const html = await container.renderToString(Comparison);
    const names = [...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1]);
    expect(names).toEqual(['Public AI subscriptions', 'Umbreonics', 'Do-it-yourself servers']);
    expect(html).toMatch(/compare__option--ours[^>]*aria-label="Umbreonics"/);
  });
});

describe('PilotCallout', () => {
  it('invites five pilot businesses by email', async () => {
    const html = await container.renderToString(PilotCallout);
    expect(html).toContain('Five pilot businesses, early 2027.');
    expect(html).toMatch(/href="mailto:contact@umbreonics\.com\?subject=Pilot%20program"[^>]*>Apply to be a pilot</);
  });
});

describe('ContactBand', () => {
  it('offers a demo and the address', async () => {
    const html = await container.renderToString(ContactBand);
    expect(html).toContain('href="mailto:contact@umbreonics.com?subject=Demo%20request"');
    expect(html).toContain('>contact@umbreonics.com</a>');
  });
});
