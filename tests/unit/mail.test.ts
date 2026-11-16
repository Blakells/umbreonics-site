import { describe, expect, it } from 'vitest';
import { mailto, quoteFor, SUBJECTS } from '../../src/lib/mail';

describe('mailto', () => {
  it('addresses the contact address with an encoded subject', () => {
    expect(mailto(SUBJECTS.demo)).toBe('mailto:contact@umbreonics.com?subject=Demo%20request');
  });

  it('names the service in a quote request', () => {
    expect(quoteFor('Launch Package')).toBe('mailto:contact@umbreonics.com?subject=Quote%20request%3A%20Launch%20Package');
  });
});
