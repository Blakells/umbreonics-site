import { describe, expect, it } from 'vitest';
import { findViolations, visibleText } from '../../scripts/lib/content-rules.mjs';

const ids = (text: string) => findViolations(text).map((v) => v.rule);

describe('findViolations', () => {
  it('flags any dollar amount', () => {
    expect(ids('from $5 a month')).toEqual(['money']);
    expect(ids('one flat monthly price per business')).toEqual([]);
  });

  it('flags a Gmail address', () => {
    expect(ids('write to someone' + '@gmail.com today')).toEqual(['personal-email']);
    expect(ids('delivered to a Gmail inbox')).toEqual([]);
  });

  it('flags phone numbers and tel: links, but not dates, counts or words ending in tel:', () => {
    expect(ids('call (555) 010-0199')).toEqual(['phone']);
    expect(ids('<a href="tel:+15550100199">')).toEqual(['phone']);
    expect(ids('October 2026, 384 GB, 4 × RTX PRO 6000')).toEqual([]);
    expect(ids('hotel: downtown, intel: gathered')).toEqual([]);
  });

  it("flags a link to Blake's personal site", () => {
    expect(ids('see blakells' + '.dev')).toEqual(['personal-site']);
  });

  it('flags testimonials and "trusted by" claims', () => {
    expect(ids('Trusted by local firms')).toEqual(['testimonial']);
    expect(ids('Read our testimonials')).toEqual(['testimonial']);
  });

  it('flags a claimed NVIDIA partnership, but not naming the GPUs', () => {
    expect(ids('an NVIDIA partner')).toEqual(['nvidia-claim']);
    expect(ids('endorsed by NVIDIA')).toEqual(['nvidia-claim']);
    expect(ids('4 × NVIDIA RTX PRO 6000 Blackwell')).toEqual([]);
  });

  it('flags placeholders', () => {
    expect(ids('TODO: write this')).toEqual(['placeholder']);
    expect(ids('Lorem ipsum dolor')).toEqual(['placeholder']);
  });

  it('reports the line number of each match', () => {
    expect(findViolations('ok\nok\nTBD')).toEqual([{ rule: 'placeholder', message: 'a placeholder', line: 3 }]);
  });
});

describe('visibleText', () => {
  it('drops scripts, styles and tags and decodes entities, so an encoded amount is still caught', () => {
    const html = '<style>.a{}</style><p>Fish &amp; chips &#36;5</p><script>var x = 1;</script>';
    expect(visibleText(html).trim()).toBe('Fish & chips $5');
    expect(ids(visibleText(html))).toEqual(['money']);
  });
});
