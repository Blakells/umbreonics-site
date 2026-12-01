/**
 * @typedef {{ id: string, message: string, pattern: RegExp }} Rule
 * @typedef {{ rule: string, message: string, line: number }} Violation
 */

/** @type {Rule[]} */
export const RULES = [
  { id: 'money', message: 'a dollar amount (pricing is by quote)', pattern: /\$\s?\d/g },
  { id: 'personal-email', message: 'a personal Gmail address', pattern: /[\w.+-]+@gmail\.com/gi },
  {
    id: 'phone',
    message: 'a phone number or tel: link',
    pattern: /\btel:|\(\d{3}\)\s?\d{3}[-.\s‑]\d{4}\b|\b\d{3}[-.‑]\d{3}[-.‑]\d{4}\b/gi,
  },
  { id: 'personal-site', message: "a link to Blake's personal site", pattern: /blakells\.dev/gi },
  { id: 'testimonial', message: 'a testimonial or "trusted by" claim', pattern: /\btestimonials?\b|\btrusted by\b/gi },
  {
    id: 'nvidia-claim',
    message: 'a claimed partnership with, or endorsement by, NVIDIA',
    pattern: /NVIDIA[- ](?:partner|certified|endorsed|approved)|(?:partner(?:ed|ship)?|certified|endorsed|approved) (?:with|by) NVIDIA/gi,
  },
  { id: 'placeholder', message: 'a placeholder', pattern: /\b(?:TODO|TBD)\b|lorem ipsum/gi },
];

/**
 * Find rule matches in a text.
 * @param {string} text
 * @returns {Violation[]}
 */
export function findViolations(text) {
  /** @type {Violation[]} */
  const found = [];
  for (const rule of RULES) {
    for (const match of text.matchAll(rule.pattern)) {
      const at = match.index ?? 0;
      found.push({ rule: rule.id, message: rule.message, line: text.slice(0, at).split('\n').length });
    }
  }
  return found;
}

/**
 * The text a visitor sees on an HTML page: scripts, styles and tags removed, common entities decoded,
 * so an amount written as an entity (`&#36;5`) is still caught.
 * @param {string} html
 */
export function visibleText(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#36;|&dollar;/g, '$')
    .replace(/&amp;/g, '&');
}
