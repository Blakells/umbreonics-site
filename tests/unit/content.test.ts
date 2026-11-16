import { describe, expect, it } from 'vitest';
import { content } from '../../src/lib/content';

const all = JSON.stringify(content);

describe('content', () => {
  it('lists the three services in order', () => {
    expect(content.services.map((s) => s.name)).toEqual(['Umbreonics Workspace', 'Private Inference API', 'Launch Package']);
  });

  it('runs the data flow from the business, through the stack, back to the team', () => {
    expect(content.flow.map((node) => node.label)).toEqual(['In', 'Umbreonics private AI stack', 'Out']);
  });

  it('marks Umbreonics as ours in the comparison, with one value per criterion', () => {
    const ours = content.comparison.options.filter((o) => o.ours);
    expect(ours.map((o) => o.name)).toEqual(['Umbreonics']);
    for (const option of content.comparison.options) expect(option.values).toHaveLength(content.comparison.criteria.length);
  });

  it('starts the timeline with the company being formed', () => {
    expect(content.timeline[0]).toMatchObject({ when: 'October 2026', what: 'Company formed' });
  });

  it('never states a price', () => {
    expect(all).not.toMatch(/\$\s?\d/);
  });
});
