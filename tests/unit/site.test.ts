import { describe, expect, it } from 'vitest';
import { z } from 'astro/zod';
import { parseYamlData } from '../../src/lib/yaml-data';
import { site } from '../../src/lib/site';

describe('parseYamlData', () => {
  const Schema = z.object({ name: z.string(), count: z.number().int() });

  it('returns the validated object', () => {
    expect(parseYamlData('name: x\ncount: 3\n', Schema, 'test.yaml')).toEqual({ name: 'x', count: 3 });
  });

  it('names the file and the field when validation fails', () => {
    expect(() => parseYamlData('name: x\ncount: three\n', Schema, 'test.yaml')).toThrow(/test\.yaml.*count/s);
  });
});

describe('site facts', () => {
  it('publishes the contact address on the domain, and no phone number', () => {
    expect(site.email).toBe('contact@umbreonics.com');
    expect(site).not.toHaveProperty('phone');
  });

  it('says when the platform goes live, in the status line too', () => {
    expect(site.launch).toBe('January 2027');
    expect(site.status).toContain(`Going live ${site.launch}`);
  });

  it('cites the source of the statistic', () => {
    expect(site.problem.figure).toBe('82%');
    expect(site.problem.source).toMatch(/^Bluevine, Small Business AI Trends Report 2026/);
  });
});
