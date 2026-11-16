import { site } from './site';

/** The subject line of each kind of email the site asks for. */
export const SUBJECTS = {
  demo: 'Demo request',
  quote: 'Quote request',
  pilot: 'Pilot program',
} as const;

/** A mailto: link to the contact address with the subject filled in. */
export function mailto(subject: string): string {
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
}

/** The quote link for one service: "Quote request: <service name>". */
export function quoteFor(service: string): string {
  return mailto(`${SUBJECTS.quote}: ${service}`);
}
