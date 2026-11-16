# Umbreonics Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build umbreonics.com, the customer site for Umbreonics LLC, as specified in
`docs/superpowers/specs/2026-11-16-umbreonics-site-design.md`, and launch it on GitHub Pages.

**Architecture:** A static Astro site. Facts used on more than one page live in `src/data/site.yaml`,
and the services, data flow, firms, comparison and timeline in `src/data/content.yaml`, each validated
by a schema at build time. Small Astro components render them; seven pages compose the components.
Every call to action is a `mailto:` link built by one helper. A GitHub Actions workflow builds once,
runs every check against that build, and only then deploys it to GitHub Pages.

**Tech Stack:** Astro 7.4.8, TypeScript 6.0.3, Vitest 5.1.0 (with Astro's container API), Playwright
1.65.0 with axe, html-validate, linkinator, Lighthouse CI, and self-hosted Fontsource fonts (Space
Grotesk, Inter, JetBrains Mono). The tooling matches blakells.dev, Blake's personal site.

**Public repository.** `Blakells/umbreonics-site` is public. Never commit prices, discount amounts,
costs, projections or anything from Blake's pitch deck that the site itself does not say. The deck
stays outside the repository.

**Running Playwright.** Install Chromium once per machine with `npx playwright install chromium`. If
browsers live elsewhere, set `PLAYWRIGHT_BROWSERS_PATH` for every command that runs Playwright
(`npx playwright test`, `npm run check`, `npm run make:og`).

---

## File structure

```text
package.json, package-lock.json   dependencies and scripts (npm run check runs everything CI runs)
.nvmrc                            the Node version
astro.config.mjs                  static site, trailing slashes, sitemap
tsconfig.json, vitest.config.ts, playwright.config.ts
.htmlvalidate.json, lighthouserc.json
.github/workflows/ci.yml          build, check, then deploy to Pages
README.md

src/data/site.yaml                facts used on more than one page (address, launch, status line, hardware, statistic)
src/data/content.yaml             services, data flow, firms, comparison, timeline
src/lib/yaml-data.ts              parse + validate a YAML file, naming the failing fields
src/lib/site.ts                   site facts, typed
src/lib/content.ts                shared content, typed
src/lib/mail.ts                   mailto: links with subjects
src/styles/tokens.css             colors, type, spacing from the deck
src/styles/global.css             base styles and shared classes (.label, .ticks, .dark, ...)
src/layouts/BaseLayout.astro      head, fonts, header, main, footer
src/components/Mark.astro         the four-square mark (inline SVG)
src/components/Button.astro       primary, secondary and accent buttons
src/components/SiteHeader.astro   mark, nav, "Book a demo"
src/components/SiteFooter.astro   company line, address, privacy link
src/components/StatusChip.astro   "Going live January 2027 · Taking five pilot businesses"
src/components/ServiceCard.astro  one service with its quote link
src/components/FlowDiagram.astro  in -> private AI stack -> out
src/components/Comparison.astro   public AI vs Umbreonics vs do-it-yourself servers
src/components/PilotCallout.astro the five-pilot invitation
src/components/ContactBand.astro  closing call to action
src/pages/index.astro, services.astro, how-it-works.astro, about.astro, contact.astro, privacy.astro, 404.astro
public/favicon.svg, public/og.png

scripts/lib/serve.mjs             serve dist/ the way GitHub Pages does (used by tests and Lighthouse-free previews)
scripts/serve.mjs                 npm run preview
scripts/lib/content-rules.mjs     the content rules (spec section 7)
scripts/check-content.mjs         apply them to src/, public/ and dist/
scripts/make-og.mjs               render public/og.png

tests/unit/*.test.ts              Vitest
tests/e2e/*.spec.ts, pages.ts     Playwright
```

---

## Phase 1: Project and data

### Task 1: Project files and dependencies

**Files:**
- Create: `package.json`, `.nvmrc`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`
- Exists already: `.gitignore`, `docs/`

The `overrides` entry keeps `@axe-core/playwright` on the same `playwright-core` as `@playwright/test`;
without it the type check fails on two different `Page` types.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "umbreonics-site",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=22.23.4"
  },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "node scripts/serve.mjs",
    "check:types": "astro check",
    "test:unit": "vitest run",
    "test:e2e": "playwright test",
    "check:content": "node scripts/check-content.mjs",
    "check:html": "html-validate \"dist/**/*.html\"",
    "check:links": "linkinator dist --recurse --skip '^https?://(?!127\\.0\\.0\\.1)'",
    "check:lighthouse": "lhci autorun",
    "check": "npm run check:types && npm run test:unit && npm run build && npm run check:content && npm run check:html && npm run check:links && npm run test:e2e && npm run check:lighthouse",
    "make:og": "node scripts/make-og.mjs"
  },
  "dependencies": {
    "@astrojs/sitemap": "3.7.4",
    "@fontsource/inter": "5.3.0",
    "@fontsource/jetbrains-mono": "5.3.0",
    "@fontsource/space-grotesk": "5.3.0",
    "astro": "7.4.8",
    "yaml": "2.9.1"
  },
  "devDependencies": {
    "@astrojs/check": "0.9.12",
    "@axe-core/playwright": "4.14.0",
    "@lhci/cli": "0.16.0",
    "@playwright/test": "1.65.0",
    "html-validate": "11.21.0",
    "linkinator": "8.1.0",
    "typescript": "6.0.3",
    "vitest": "5.1.0"
  },
  "overrides": {
    "playwright-core": "1.65.0"
  }
}
```
- [ ] **Step 2: Create `.nvmrc`**

```text
24
```
- [ ] **Step 3: Create `astro.config.mjs`**

```js
// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://umbreonics.com',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
```
- [ ] **Step 4: Create `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", ".lighthouseci", "test-results", "playwright-report"]
}
```
- [ ] **Step 5: Create `vitest.config.ts`**

```ts
/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: { include: ['tests/unit/**/*.test.ts'] },
});
```
- [ ] **Step 6: Install**

Run: `npm install && npx playwright install chromium && npx astro --version`
Expected: the install finishes and the last line names Astro `v7.4.8`.
- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json .nvmrc astro.config.mjs tsconfig.json vitest.config.ts
git commit -m "Set up the Astro project

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 2: Site facts

**Files:**
- Create: `src/lib/yaml-data.ts`, `src/data/site.yaml`, `src/lib/site.ts`
- Test: `tests/unit/site.test.ts`

- [ ] **Step 1: Create `tests/unit/site.test.ts`** (the failing test)

```ts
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
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/site.test.ts`
Expected: FAIL, because `src/lib/yaml-data.ts` does not exist yet.
- [ ] **Step 3: Create `src/lib/yaml-data.ts`**

```ts
import { parse } from 'yaml';
import type { z } from 'astro/zod';

/** Parse a YAML string and validate it, naming the file and the failing fields in the error. */
export function parseYamlData<T extends z.ZodType>(raw: string, schema: T, file: string): z.infer<T> {
  const result = schema.safeParse(parse(raw));
  if (!result.success) {
    const fields = result.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`);
    throw new Error(`${file} is invalid:\n${fields.join('\n')}`);
  }
  return result.data;
}
```
- [ ] **Step 4: Create `src/data/site.yaml`**

```yaml
# Facts used on more than one page. Change a fact here and every page follows.
name: Umbreonics
legalName: Umbreonics LLC
url: https://umbreonics.com
email: contact@umbreonics.com
location: Florence, SC
founder: Blake Bailey
launch: January 2027
# The status chip. After launch, this is the one line to change.
status: Going live January 2027 · Taking five pilot businesses
hardware:
  gpus: 4 × NVIDIA RTX PRO 6000 Blackwell
  memory: 384 GB
problem:
  figure: 82%
  claim: of small businesses hit a barrier when they try to use AI more deeply. The top reason is data security.
  source: Bluevine, Small Business AI Trends Report 2026 (942 owners surveyed)
```
- [ ] **Step 5: Create `src/lib/site.ts`**

```ts
import { z } from 'astro/zod';
import raw from '../data/site.yaml?raw';
import { parseYamlData } from './yaml-data';

const Site = z.object({
  name: z.string(),
  legalName: z.string(),
  url: z.url(),
  email: z.email(),
  location: z.string(),
  founder: z.string(),
  launch: z.string(),
  status: z.string(),
  hardware: z.object({ gpus: z.string(), memory: z.string() }),
  problem: z.object({ figure: z.string(), claim: z.string(), source: z.string() }),
});

export type Site = z.infer<typeof Site>;
export const site: Site = parseYamlData(raw, Site, 'src/data/site.yaml');
```
- [ ] **Step 6: Run it to see it pass**

Run: `npx vitest run tests/unit/site.test.ts`
Expected: `Tests  5 passed (5)`.
- [ ] **Step 7: Commit**

```bash
git add src/lib/yaml-data.ts src/data/site.yaml src/lib/site.ts tests/unit/site.test.ts
git commit -m "Add the site facts

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 3: Email links

**Files:**
- Create: `src/lib/mail.ts`
- Test: `tests/unit/mail.test.ts`

Every call to action on the site is one of these links (spec section 2).

- [ ] **Step 1: Create `tests/unit/mail.test.ts`** (the failing test)

```ts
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
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/mail.test.ts`
Expected: FAIL, because `src/lib/mail.ts` does not exist yet.
- [ ] **Step 3: Create `src/lib/mail.ts`**

```ts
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
```
- [ ] **Step 4: Run it to see it pass**

Run: `npx vitest run tests/unit/mail.test.ts`
Expected: `Tests  2 passed (2)`.
- [ ] **Step 5: Commit**

```bash
git add src/lib/mail.ts tests/unit/mail.test.ts
git commit -m "Add the email link helper

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 4: Shared content

**Files:**
- Create: `src/data/content.yaml`, `src/lib/content.ts`
- Test: `tests/unit/content.test.ts`

Every line here traces to Blake's pitch deck or his answers (spec section 3). No amounts.

- [ ] **Step 1: Create `tests/unit/content.test.ts`** (the failing test)

```ts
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
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/content.test.ts`
Expected: FAIL, because `src/lib/content.ts` does not exist yet.
- [ ] **Step 3: Create `src/data/content.yaml`**

```yaml
# Content used on more than one page: the services, the data flow, the firms, the comparison and the timeline.
services:
  - name: Umbreonics Workspace
    kind: Subscription
    summary: "A private AI assistant for the whole team: chat, answers from company files, and drafts of emails, quotes and procedures."
    includes:
      - Chat and search across your own documents
      - Answers that point back to the file they came from
      - Drafts of emails, quotes and procedures
      - One flat monthly price for the business, not per seat
    suits: Any team that wants an assistant that knows its own files.
  - name: Private Inference API
    kind: Usage-based
    summary: OpenAI-compatible endpoints for open-weight models, including versions fine-tuned on your own data.
    includes:
      - OpenAI-compatible endpoints
      - Open-weight models, hosted in Florence
      - Fine-tunes built on your own data
      - Billed by use, not by headcount
    suits: Firms with a developer, or a tool that needs an AI endpoint.
  - name: Launch Package
    kind: One-time
    summary: "Fixed-scope setup: we connect your documents, build your first three workflows and train your staff."
    includes:
      - Documents connected and indexed
      - First three workflows built with you
      - Staff trained, in plain language
      - On site in Florence or remote
    suits: Every new Workspace customer. Pilot businesses get it at a discount.
flow:
  - label: In
    title: From your business
    items:
      - Files, email and CRM records
      - Staff questions and requests
      - Routine tasks to automate
  - label: Umbreonics private AI stack
    title: Where the work happens
    items:
      - A search index over your documents
      - Open-weight models, fine-tuned where useful
      - A workflow engine for repeat tasks
  - label: Out
    title: Back to your team
    items:
      - Answers that cite their sources
      - Drafts of emails, quotes and procedures
      - Tasks done on a schedule
firms:
  - name: Accounting and tax practices
    line: Client ledgers, returns and payroll questions answered from one place.
  - name: Law offices
    line: Case files and correspondence searched, with a citation for every answer.
  - name: Insurance agencies
    line: Policy language and client records looked up in plain English.
  - name: Real-estate brokerages
    line: Contracts, listings and client notes kept in-house and close at hand.
  - name: Contractors
    line: Quotes and change orders drafted from your own past jobs.
  - name: Other small firms
    line: Any Florence-area business whose work involves client data it would rather not hand over.
comparison:
  criteria:
    - Where your data goes
    - Setup
    - Fit to your work
    - How the cost grows
  options:
    - name: Public AI subscriptions
      values:
        - A third-party cloud
        - Self-serve
        - General-purpose
        - Per seat, rising with headcount
    - name: Umbreonics
      ours: true
      values:
        - Dedicated GPUs in South Carolina
        - Done for you, on site or remote
        - Workflows and fine-tunes on your data
        - One flat monthly price per business
    - name: Do-it-yourself servers
      values:
        - Stays in-house
        - Needs in-house expertise
        - Possible, with expertise
        - Large up-front hardware cost
timeline:
  - when: October 2026
    what: Company formed
    detail: Umbreonics LLC registered in South Carolina.
  - when: Nov – Dec 2026
    what: Building now
    detail: The GPU platform, its liquid cooling and the software stack.
  - when: January 2027
    what: Go live
    detail: The GPUs arrive and private AI comes online.
  - when: Early 2027
    what: Pilots, then launch
    detail: Five pilot businesses, then Workspace and the API open to every business.
```
- [ ] **Step 4: Create `src/lib/content.ts`**

```ts
import { z } from 'astro/zod';
import raw from '../data/content.yaml?raw';
import { parseYamlData } from './yaml-data';

const Service = z.object({
  name: z.string(),
  kind: z.string(),
  summary: z.string(),
  includes: z.array(z.string()).min(1),
  suits: z.string(),
});

const Content = z.object({
  services: z.array(Service).length(3),
  flow: z.array(z.object({ label: z.string(), title: z.string(), items: z.array(z.string()).min(1) })).length(3),
  firms: z.array(z.object({ name: z.string(), line: z.string() })).min(1),
  comparison: z
    .object({
      criteria: z.array(z.string()).min(1),
      options: z.array(z.object({ name: z.string(), ours: z.boolean().default(false), values: z.array(z.string()) })).min(2),
    })
    .refine((c) => c.options.every((o) => o.values.length === c.criteria.length), {
      message: 'every option needs one value per criterion',
    }),
  timeline: z.array(z.object({ when: z.string(), what: z.string(), detail: z.string() })).min(1),
});

export type Service = z.infer<typeof Service>;
export type Content = z.infer<typeof Content>;
export const content: Content = parseYamlData(raw, Content, 'src/data/content.yaml');
```
- [ ] **Step 5: Run it to see it pass**

Run: `npx vitest run tests/unit/content.test.ts`
Expected: `Tests  5 passed (5)`.
- [ ] **Step 6: Commit**

```bash
git add src/data/content.yaml src/lib/content.ts tests/unit/content.test.ts
git commit -m "Add the shared content

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

## Phase 2: Look and components

### Task 5: Tokens and global styles

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`

Colors and type come from the deck (spec section 4). The pages exercise these styles; Task 10 onward
checks them in a browser.

- [ ] **Step 1: Create `src/styles/tokens.css`**

```css
:root {
  color-scheme: light;

  /* From the pitch deck. */
  --color-paper: #f3f1ec;
  --color-card: #fbfaf6;
  --color-sand: #e7e2d7;
  --color-line: #e0dacb;
  --color-line-strong: #cdc6b6;
  --color-heading: #121821;
  --color-text: #4a5260;
  --color-accent: #1f6f62;
  --color-ink: #0e131b;
  --color-panel: #182130;
  --color-teal: #3ccfbe;
  --color-mist: #b8c3cf;
  --color-on-ink: #f3f1ec;

  --font-display: 'Space Grotesk', 'Inter', system-ui, sans-serif;
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  --step--1: 0.875rem;
  --step-0: 1rem;
  --step-1: 1.1875rem;
  --step-2: 1.3125rem;
  --step-3: clamp(1.75rem, 4vw, 2.25rem);
  --step-4: clamp(2.375rem, 7vw, 3.8rem);

  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.5rem;
  --space-6: 2rem;
  --space-7: 3rem;
  --space-8: 5.5rem;

  --radius: 12px;
  --radius-button: 8px;
  --measure: 66ch;
  --page-max: 75rem;
  --gutter: clamp(1rem, 5vw, 4.5rem);
  --label-tracking: 0.16em;
}
```
- [ ] **Step 2: Create `src/styles/global.css`**

```css
@import './tokens.css';

*, *::before, *::after { box-sizing: border-box; }

html { background: var(--color-paper); -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  background: var(--color-paper);
  color: var(--color-text);
  font: 400 var(--step-0) / 1.65 var(--font-sans);
  -webkit-font-smoothing: antialiased;
}

img { max-width: 100%; height: auto; display: block; }

h1, h2, h3 { font-family: var(--font-display); font-weight: 700; color: var(--color-heading); margin: 0; text-wrap: balance; }
h1 { font-size: var(--step-4); line-height: 1.07; letter-spacing: -0.032em; }
h2 { font-size: var(--step-3); line-height: 1.16; letter-spacing: -0.024em; }
h3 { font-size: var(--step-2); line-height: 1.25; letter-spacing: -0.018em; }
p { margin: 0; }
ul { margin: 0; }

a { color: var(--color-accent); text-decoration-color: rgb(31 111 98 / 0.4); text-underline-offset: 0.2em; }
a:hover { color: var(--color-heading); }
:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; border-radius: 2px; }

.container { width: 100%; max-width: var(--page-max); margin-inline: auto; padding-inline: var(--gutter); }
.section { padding-block: var(--space-8) 0; display: grid; gap: var(--space-5); }
.section__head { display: grid; gap: var(--space-4); max-width: 46rem; }
.lede { font-size: var(--step-1); line-height: 1.62; max-width: 42rem; }
.label {
  font-family: var(--font-mono); font-weight: 700; font-size: 0.6875rem; line-height: 1.6;
  letter-spacing: var(--label-tracking); text-transform: uppercase; color: var(--color-accent);
}
.prose { max-width: var(--measure); display: grid; gap: var(--space-4); }
.prose h2 { font-size: var(--step-2); margin-top: var(--space-5); }
.prose ul { padding-left: 1.25em; display: grid; gap: var(--space-2); }
.prose strong { color: var(--color-heading); }

.ticks { list-style: none; padding: 0; display: grid; gap: var(--space-2); }
.ticks li { position: relative; padding-left: 1.1rem; }
.ticks li::before {
  content: ''; position: absolute; left: 0; top: 0.62em; width: 5px; height: 5px;
  border-radius: 1px; background: var(--color-accent);
}

.dark { background: var(--color-ink); color: var(--color-mist); }
.dark h2, .dark h3 { color: var(--color-on-ink); }
.dark .label { color: var(--color-teal); }
.dark a { color: var(--color-teal); }

.skip-link {
  position: absolute; left: var(--space-4); top: -6rem; z-index: 10;
  background: var(--color-ink); color: var(--color-on-ink);
  padding: var(--space-2) var(--space-4); border-radius: var(--radius-button); font-weight: 500;
}
.skip-link:focus { top: var(--space-4); color: var(--color-on-ink); }

.visually-hidden {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}
```
- [ ] **Step 3: Commit**

```bash
git add src/styles/tokens.css src/styles/global.css
git commit -m "Add the design tokens and global styles

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 6: Mark, button, header, footer and layout

**Files:**
- Create: `src/components/Mark.astro`, `src/components/Button.astro`, `src/components/SiteHeader.astro`,
  `src/components/SiteFooter.astro`, `src/layouts/BaseLayout.astro`, `public/favicon.svg`
- Test: `tests/unit/chrome.test.ts`

- [ ] **Step 1: Create `tests/unit/chrome.test.ts`** (the failing test)

```ts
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
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/chrome.test.ts`
Expected: FAIL, because the components do not exist yet.
- [ ] **Step 3: Create `src/components/Mark.astro`**

```astro
---
interface Props {
  /** Width and height in pixels. */
  size?: number;
}
const { size = 28 } = Astro.props;
---
<svg class="mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect x="1" y="1" width="14" height="14" rx="3.5" fill="#182130" stroke="#3ccfbe" stroke-width="1.2" />
  <rect x="5" y="5" width="6" height="6" rx="1.5" fill="none" stroke="#3ccfbe" stroke-width="1.2" />
  <rect x="17" y="1" width="14" height="14" rx="3.5" fill="#182130" />
  <rect x="21" y="5" width="6" height="6" rx="1.5" fill="none" stroke="#4a5568" stroke-width="1.2" />
  <rect x="1" y="17" width="14" height="14" rx="3.5" fill="#182130" />
  <rect x="5" y="21" width="6" height="6" rx="1.5" fill="none" stroke="#4a5568" stroke-width="1.2" />
  <rect x="17" y="17" width="14" height="14" rx="3.5" fill="#3ccfbe" />
  <rect x="21" y="21" width="6" height="6" rx="1.5" fill="#0e131b" />
</svg>
```
- [ ] **Step 4: Create `public/favicon.svg`** (the same mark, standalone)

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect x="1" y="1" width="14" height="14" rx="3.5" fill="#182130" stroke="#3ccfbe" stroke-width="1.2"/>
  <rect x="5" y="5" width="6" height="6" rx="1.5" fill="none" stroke="#3ccfbe" stroke-width="1.2"/>
  <rect x="17" y="1" width="14" height="14" rx="3.5" fill="#182130"/>
  <rect x="21" y="5" width="6" height="6" rx="1.5" fill="none" stroke="#4a5568" stroke-width="1.2"/>
  <rect x="1" y="17" width="14" height="14" rx="3.5" fill="#182130"/>
  <rect x="5" y="21" width="6" height="6" rx="1.5" fill="none" stroke="#4a5568" stroke-width="1.2"/>
  <rect x="17" y="17" width="14" height="14" rx="3.5" fill="#3ccfbe"/>
  <rect x="21" y="21" width="6" height="6" rx="1.5" fill="#0e131b"/>
</svg>
```
- [ ] **Step 5: Create `src/components/Button.astro`**

```astro
---
interface Props {
  href: string;
  /** primary: ink on paper; secondary: outlined; accent: teal, for dark bands. */
  variant?: 'primary' | 'secondary' | 'accent';
  size?: 'normal' | 'small';
}
const { href, variant = 'primary', size = 'normal' } = Astro.props;
---
<a class:list={['button', `button--${variant}`, { 'button--small': size === 'small' }]} href={href}><slot /></a>

<style>
  .button {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 0.85rem 1.6rem; border-radius: var(--radius-button); border: 1px solid transparent;
    font-size: 0.9375rem; font-weight: 500; text-decoration: none; white-space: nowrap;
  }
  .button--small { padding: 0.6rem 1.1rem; font-size: 0.875rem; }
  .button--primary { background: var(--color-ink); border-color: var(--color-ink); color: var(--color-on-ink); }
  .button--primary:hover { background: var(--color-accent); border-color: var(--color-accent); color: var(--color-on-ink); }
  .button--secondary { background: transparent; border-color: var(--color-line-strong); color: var(--color-heading); }
  .button--secondary:hover { border-color: var(--color-heading); color: var(--color-heading); }
  .button--accent { background: var(--color-teal); border-color: var(--color-teal); color: var(--color-ink); }
  .button--accent:hover { filter: brightness(1.08); color: var(--color-ink); }
</style>
```
- [ ] **Step 6: Create `src/components/SiteHeader.astro`**

```astro
---
import { mailto, SUBJECTS } from '../lib/mail';
import { site } from '../lib/site';
import Button from './Button.astro';
import Mark from './Mark.astro';

const links = [
  { href: '/services/', label: 'Services' },
  { href: '/how-it-works/', label: 'How it works' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];
const path = Astro.url.pathname;
---
<header class="site-header">
  <div class="container site-header__inner">
    <a class="site-header__brand" href="/"><Mark size={28} />{site.name}</a>
    <nav class="site-header__nav" aria-label="Main">
      <ul>
        {links.map((link) => (
          <li><a href={link.href} aria-current={path.startsWith(link.href) ? 'page' : undefined}>{link.label}</a></li>
        ))}
      </ul>
    </nav>
    <div class="site-header__cta"><Button href={mailto(SUBJECTS.demo)} size="small">Book a demo</Button></div>
  </div>
</header>

<style>
  .site-header { border-bottom: 1px solid var(--color-line); }
  .site-header__inner {
    display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-6);
    padding-block: var(--space-4);
  }
  .site-header__brand {
    display: inline-flex; align-items: center; gap: var(--space-3);
    font-family: var(--font-display); font-weight: 700; font-size: 1.1875rem; letter-spacing: -0.015em;
    color: var(--color-heading); text-decoration: none;
  }
  .site-header__nav ul { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-6); list-style: none; padding: 0; }
  .site-header__nav a {
    display: inline-block; padding-block: var(--space-1);
    font-size: 0.9375rem; font-weight: 500; color: var(--color-text); text-decoration: none;
  }
  .site-header__nav a:hover { color: var(--color-heading); }
  .site-header__nav a[aria-current='page'] { color: var(--color-heading); box-shadow: inset 0 -2px 0 var(--color-accent); }
  .site-header__cta { margin-left: auto; }
  @media (max-width: 52rem) {
    .site-header__nav { order: 3; flex-basis: 100%; }
    .site-header__nav ul { gap: var(--space-1) var(--space-5); }
  }
</style>
```
- [ ] **Step 7: Create `src/components/SiteFooter.astro`**

```astro
---
import { site } from '../lib/site';
import Mark from './Mark.astro';

const year = new Date().getFullYear();
---
<footer class="site-footer dark">
  <div class="container site-footer__inner">
    <a class="site-footer__brand" href="/"><Mark size={22} />{site.name}</a>
    <p class="site-footer__legal">
      {site.legalName} · {site.location} · <a href={`mailto:${site.email}`}>{site.email}</a> · <a href="/privacy/">Privacy</a>
    </p>
    <p class="site-footer__legal">© {year} {site.legalName}</p>
  </div>
</footer>

<style>
  .site-footer { margin-top: var(--space-8); }
  .site-footer__inner {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
    gap: var(--space-3) var(--space-6); padding-block: var(--space-6);
  }
  .site-footer__brand {
    display: inline-flex; align-items: center; gap: var(--space-2);
    font-family: var(--font-display); font-weight: 700; color: var(--color-on-ink); text-decoration: none;
  }
  .site-footer__legal { font-family: var(--font-mono); font-size: 0.75rem; letter-spacing: 0.02em; color: var(--color-mist); }
  .site-footer__legal a { color: var(--color-on-ink); }
</style>
```
- [ ] **Step 8: Create `src/layouts/BaseLayout.astro`**

```astro
---
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '../styles/global.css';
import SiteFooter from '../components/SiteFooter.astro';
import SiteHeader from '../components/SiteHeader.astro';
import { site } from '../lib/site';

interface Props {
  /** The full page title, for example "Services · Umbreonics". */
  title: string;
  description: string;
}
const { title, description } = Astro.props;
const canonical = new URL(Astro.url.pathname, site.url).href;
const image = new URL('/og.png', site.url).href;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{title}</title>
    <meta name="description" content={description}>
    <link rel="canonical" href={canonical}>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="sitemap" href="/sitemap-index.xml">
    <meta name="theme-color" content="#f3f1ec">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content={site.name}>
    <meta property="og:title" content={title}>
    <meta property="og:description" content={description}>
    <meta property="og:url" content={canonical}>
    <meta property="og:image" content={image}>
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main" tabindex="-1">
      <slot />
    </main>
    <SiteFooter />
  </body>
</html>
```
- [ ] **Step 9: Run it to see it pass**

Run: `npx vitest run tests/unit/chrome.test.ts`
Expected: `Tests  5 passed (5)`.
- [ ] **Step 10: Commit**

```bash
git add src/components/Mark.astro public/favicon.svg src/components/Button.astro src/components/SiteHeader.astro src/components/SiteFooter.astro src/layouts/BaseLayout.astro tests/unit/chrome.test.ts
git commit -m "Add the mark, header, footer and base layout

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 7: Status chip and service card

**Files:**
- Create: `src/components/StatusChip.astro`, `src/components/ServiceCard.astro`
- Test: `tests/unit/cards.test.ts`

- [ ] **Step 1: Create `tests/unit/cards.test.ts`** (the failing test)

```ts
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
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/cards.test.ts`
Expected: FAIL, because the components do not exist yet.
- [ ] **Step 3: Create `src/components/StatusChip.astro`**

```astro
---
import { site } from '../lib/site';
---
<p class="chip"><span class="chip__dot" aria-hidden="true"></span>{site.status}</p>

<style>
  .chip {
    display: inline-flex; align-items: center; gap: var(--space-2); justify-self: start;
    padding: 0.5rem 1rem 0.5rem 0.875rem; border-radius: 999px;
    border: 1px solid rgb(31 111 98 / 0.34); background: var(--color-card);
    font-family: var(--font-mono); font-weight: 700; font-size: 0.6875rem; line-height: 1.5;
    letter-spacing: 0.12em; text-transform: uppercase; color: var(--color-accent);
  }
  .chip__dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--color-accent); }
</style>
```
- [ ] **Step 4: Create `src/components/ServiceCard.astro`**

```astro
---
import type { Service } from '../lib/content';
import { quoteFor } from '../lib/mail';

interface Props {
  service: Service;
  /** The heading level of the service's name: h3 in a list of cards, h2 on the Services page. */
  level?: 'h2' | 'h3';
  /** Also say who the service suits (the Services page). */
  full?: boolean;
}
const { service, level = 'h3', full = false } = Astro.props;
const Heading = level;
---
<article class="service">
  <p class="label">{service.kind}</p>
  <Heading class="service__name">{service.name}</Heading>
  <p class="service__summary">{service.summary}</p>
  <ul class="ticks service__includes">
    {service.includes.map((item) => <li>{item}</li>)}
  </ul>
  {full && <p class="service__suits"><strong>Suits:</strong> {service.suits}</p>}
  <a class="service__quote" href={quoteFor(service.name)}>Get a quote<span class="visually-hidden"> for {service.name}</span></a>
</article>

<style>
  .service {
    display: flex; flex-direction: column; gap: var(--space-3);
    background: var(--color-card); border: 1px solid var(--color-line); border-radius: var(--radius);
    padding: var(--space-6) var(--space-5);
  }
  .service__name { font-size: var(--step-2); }
  .service__summary { font-size: 0.9375rem; }
  .service__includes { font-size: 0.9375rem; }
  .service__suits { font-size: 0.9375rem; }
  .service__suits strong { color: var(--color-heading); font-weight: 500; }
  .service__quote { align-self: flex-start; margin-top: auto; padding-top: var(--space-4); font-weight: 500; }
</style>
```
- [ ] **Step 5: Run it to see it pass**

Run: `npx vitest run tests/unit/cards.test.ts`
Expected: `Tests  3 passed (3)`.
- [ ] **Step 6: Commit**

```bash
git add src/components/StatusChip.astro src/components/ServiceCard.astro tests/unit/cards.test.ts
git commit -m "Add the status chip and service card

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 8: Flow diagram, comparison, pilot callout and contact band

**Files:**
- Create: `src/components/FlowDiagram.astro`, `src/components/Comparison.astro`,
  `src/components/PilotCallout.astro`, `src/components/ContactBand.astro`
- Test: `tests/unit/sections.test.ts`

The comparison is one card per option at every width, so phones need no second layout (spec section 4).

- [ ] **Step 1: Create `tests/unit/sections.test.ts`** (the failing test)

```ts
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
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/sections.test.ts`
Expected: FAIL, because the components do not exist yet.
- [ ] **Step 3: Create `src/components/FlowDiagram.astro`**

```astro
---
import { content } from '../lib/content';
---
<ol class="flow">
  {content.flow.map((node, index) => (
    <li class:list={['flow__node', { 'flow__node--ours': index === 1 }]}>
      <p class="flow__label">{node.label}</p>
      <h3 class="flow__title">{node.title}</h3>
      <ul class="ticks flow__items">
        {node.items.map((item) => <li>{item}</li>)}
      </ul>
    </li>
  ))}
</ol>

<style>
  .flow {
    display: grid; grid-template-columns: 1fr 1.14fr 1fr; gap: var(--space-7);
    list-style: none; padding: 0; margin: 0;
  }
  .flow__node {
    position: relative; display: grid; gap: var(--space-2); align-content: start;
    background: var(--color-panel); border: 1px solid rgb(184 195 207 / 0.16); border-radius: var(--radius);
    padding: var(--space-5);
  }
  .flow__node:not(:last-child)::after {
    content: '→' / ''; position: absolute; right: calc(-1 * var(--space-7) / 2); top: 50%;
    transform: translate(50%, -50%); color: var(--color-mist); font-size: 1.25rem;
  }
  .flow__node--ours { border-color: rgb(60 207 190 / 0.55); }
  .flow__label {
    font-family: var(--font-mono); font-weight: 700; font-size: 0.6875rem;
    letter-spacing: 0.14em; text-transform: uppercase; color: var(--color-mist);
  }
  .flow__node--ours .flow__label { color: var(--color-teal); }
  .flow__title { font-size: 1.0625rem; }
  .flow__items { font-size: 0.875rem; color: #d5dde5; }
  .flow__items li::before { background: var(--color-mist); border-radius: 50%; }
  .flow__node--ours .flow__items li::before { background: var(--color-teal); }
  @media (max-width: 52rem) {
    .flow { grid-template-columns: 1fr; gap: var(--space-7); }
    .flow__node:not(:last-child)::after {
      content: '↓' / ''; right: auto; left: 50%; top: auto; bottom: calc(-1 * var(--space-7) / 2);
      transform: translate(-50%, 50%);
    }
  }
</style>
```
- [ ] **Step 4: Create `src/components/Comparison.astro`**

```astro
---
import { content } from '../lib/content';

const { criteria, options } = content.comparison;
---
<div class="compare">
  {options.map((option) => (
    <section class:list={['compare__option', { 'compare__option--ours': option.ours }]} aria-label={option.name}>
      <h3 class="compare__name">{option.name}</h3>
      <dl class="compare__rows">
        {criteria.map((criterion, index) => (
          <div>
            <dt>{criterion}</dt>
            <dd>{option.values[index]}</dd>
          </div>
        ))}
      </dl>
    </section>
  ))}
</div>

<style>
  .compare { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); }
  .compare__option {
    display: grid; gap: var(--space-4); align-content: start;
    border: 1px solid var(--color-line); border-radius: var(--radius); padding: var(--space-5);
  }
  .compare__option--ours { background: var(--color-card); border-color: rgb(31 111 98 / 0.45); }
  .compare__name { font-size: 1.0625rem; }
  .compare__option--ours .compare__name { color: var(--color-accent); }
  .compare__rows { display: grid; gap: var(--space-4); margin: 0; }
  .compare__rows dt {
    font-family: var(--font-mono); font-weight: 700; font-size: 0.6875rem;
    letter-spacing: 0.14em; text-transform: uppercase; color: var(--color-text);
  }
  .compare__rows dd { margin: 0; font-size: 0.9375rem; color: var(--color-heading); }
  @media (max-width: 52rem) {
    .compare { grid-template-columns: 1fr; }
  }
</style>
```
- [ ] **Step 5: Create `src/components/PilotCallout.astro`**

```astro
---
import { mailto, SUBJECTS } from '../lib/mail';
import { site } from '../lib/site';
import Button from './Button.astro';
---
<section class="pilot" aria-labelledby="pilot-heading">
  <div class="pilot__text">
    <p class="label">Pilot program</p>
    <h2 id="pilot-heading">Five pilot businesses, early 2027.</h2>
    <p>
      The platform goes live in {site.launch}. We are taking on five businesses in the Florence area as
      pilots. Pilots start with the Launch Package at a discount and work directly with the person
      building the platform. In return, we ask for real documents, real workflows and honest feedback.
    </p>
  </div>
  <Button href={mailto(SUBJECTS.pilot)}>Apply to be a pilot</Button>
</section>

<style>
  .pilot {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-5) var(--space-7);
    background: var(--color-sand); border-radius: var(--radius); padding: var(--space-7) clamp(var(--space-5), 5vw, 3.4rem);
  }
  .pilot__text { display: grid; gap: var(--space-3); max-width: 40rem; }
</style>
```
- [ ] **Step 6: Create `src/components/ContactBand.astro`**

```astro
---
import { mailto, SUBJECTS } from '../lib/mail';
import { site } from '../lib/site';
import Button from './Button.astro';
---
<section class="contact-band" aria-labelledby="contact-band-heading">
  <div class="contact-band__text">
    <h2 id="contact-band-heading">Tell us what your team spends time on.</h2>
    <p>
      A short conversation is enough to know whether Umbreonics fits your business. Email us with the kind
      of work you do, roughly how many people, and what you would like AI to help with.
    </p>
  </div>
  <div class="contact-band__actions">
    <Button href={mailto(SUBJECTS.demo)}>Book a demo</Button>
    <a class="contact-band__mail" href={`mailto:${site.email}`}>{site.email}</a>
  </div>
</section>

<style>
  .contact-band {
    display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-6) var(--space-7); align-items: center;
    border-top: 1px solid var(--color-line); padding-top: var(--space-7);
  }
  .contact-band__text { display: grid; gap: var(--space-3); max-width: 40rem; }
  .contact-band__actions { display: grid; gap: var(--space-3); justify-items: center; }
  .contact-band__mail { font-family: var(--font-mono); font-size: 0.8125rem; }
  @media (max-width: 52rem) {
    .contact-band { grid-template-columns: 1fr; }
    .contact-band__actions { justify-items: start; }
  }
</style>
```
- [ ] **Step 7: Run it to see it pass**

Run: `npx vitest run tests/unit/sections.test.ts`
Expected: `Tests  4 passed (4)`.
- [ ] **Step 8: Commit**

```bash
git add src/components/FlowDiagram.astro src/components/Comparison.astro src/components/PilotCallout.astro src/components/ContactBand.astro tests/unit/sections.test.ts
git commit -m "Add the flow diagram, comparison, pilot callout and contact band

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

## Phase 3: Pages

### Task 9: Local server and Playwright

**Files:**
- Create: `scripts/lib/serve.mjs`, `scripts/serve.mjs`, `playwright.config.ts`
- Test: `tests/unit/serve.test.ts`

The server copies GitHub Pages: a directory serves its `index.html`, and a missing path gets
`404.html` with status 404. Playwright starts it on port 4321.

- [ ] **Step 1: Create `tests/unit/serve.test.ts`** (the failing test)

```ts
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { serveDir } from '../../scripts/lib/serve.mjs';

let root = '';
let server: { url: string; close: () => Promise<void> };

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'serve-'));
  await writeFile(join(root, 'index.html'), '<h1>home</h1>');
  await writeFile(join(root, '404.html'), '<h1>off track</h1>');
  await mkdir(join(root, 'work'));
  await writeFile(join(root, 'work', 'index.html'), '<h1>work</h1>');
  await writeFile(join(root, 'font.woff2'), 'wOF2');
  server = await serveDir(root);
});

afterAll(async () => {
  await server.close();
  await rm(root, { recursive: true, force: true });
});

describe('serveDir', () => {
  it('serves index.html for the root and for directories', async () => {
    const home = await fetch(`${server.url}/`);
    expect(home.status).toBe(200);
    expect(home.headers.get('content-type')).toContain('text/html');
    expect(await home.text()).toBe('<h1>home</h1>');
    expect(await (await fetch(`${server.url}/work/`)).text()).toBe('<h1>work</h1>');
  });

  it('sends the right type for a font', async () => {
    const font = await fetch(`${server.url}/font.woff2`);
    expect(font.headers.get('content-type')).toBe('font/woff2');
  });

  it('answers a missing path with 404.html and status 404', async () => {
    const missing = await fetch(`${server.url}/nope/`);
    expect(missing.status).toBe(404);
    expect(await missing.text()).toBe('<h1>off track</h1>');
  });

  it('answers a malformed percent-encoded path with 400 and stays up', async () => {
    const malformed = await fetch(`${server.url}/%`);
    expect(malformed.status).toBe(400);
    const followUp = await fetch(`${server.url}/`);
    expect(followUp.status).toBe(200);
  });

  it('refuses paths outside the root', async () => {
    const escape = await fetch(`${server.url}/%2e%2e%2f%2e%2e%2fetc%2fpasswd`);
    expect(escape.status).toBe(403);
    expect(await escape.text()).not.toContain('root:');
  });

  it('resolves encoded dot segments that stay inside the root', async () => {
    const inside = await fetch(`${server.url}/%2e%2e/%2e%2e/etc/passwd`);
    expect(inside.status).toBe(404);
    expect(await inside.text()).not.toContain('root:');
  });
});
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/serve.test.ts`
Expected: FAIL, because `scripts/lib/serve.mjs` does not exist yet.
- [ ] **Step 3: Create `scripts/lib/serve.mjs`**

```js
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

/**
 * Serve a built site directory over HTTP on 127.0.0.1, the way GitHub Pages does:
 * directories serve their index.html, and a missing path gets 404.html with status 404.
 * @param {string} dir
 * @param {number} [port] 0 picks a free port
 * @returns {Promise<{ url: string, close: () => Promise<void> }>}
 */
export async function serveDir(dir, port = 0) {
  const root = resolve(dir);
  const server = createServer(async (req, res) => {
    let path;
    try {
      path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    let file = normalize(join(root, path));
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      const page = await readFile(join(root, '404.html')).catch(() => Buffer.from('Not found'));
      res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }).end(page);
    }
  });
  await new Promise((ready) => server.listen(port, '127.0.0.1', () => ready(undefined)));
  const address = server.address();
  const actual = typeof address === 'object' && address ? address.port : port;
  return {
    url: `http://127.0.0.1:${actual}`,
    close: () => new Promise((done) => server.close(() => done(undefined))),
  };
}
```
- [ ] **Step 4: Create `scripts/serve.mjs`**

```js
import { serveDir } from './lib/serve.mjs';

const port = Number(process.env.PORT ?? 4321);
const { url } = await serveDir('dist', port);
console.log(`Serving dist/ at ${url}/`);
```
- [ ] **Step 5: Create `playwright.config.ts`**

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:4321' },
  webServer: {
    command: 'node scripts/serve.mjs',
    url: 'http://127.0.0.1:4321/',
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```
- [ ] **Step 6: Run it to see it pass**

Run: `npx vitest run tests/unit/serve.test.ts`
Expected: `Tests  6 passed (6)`.
- [ ] **Step 7: Commit**

```bash
git add scripts/lib/serve.mjs scripts/serve.mjs playwright.config.ts tests/unit/serve.test.ts
git commit -m "Add the local server and the Playwright config

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 10: Home page

**Files:**
- Create: `src/pages/index.astro`
- Test: `tests/e2e/pages.ts`, `tests/e2e/site.spec.ts`, `tests/e2e/home.spec.ts`

`site.spec.ts` runs six checks on every page in `PAGES`: title, description, canonical URL and one
h1; no axe violations; no sideways scrolling at 320px; the skip link first; every email link going to
the contact address with a known subject and no form; and nothing loaded from another site. Later
tasks add their page to `PAGES`.

- [ ] **Step 1: Create `tests/e2e/pages.ts`**

```ts
/** Every page the site builds (except the 404 page), for the site-wide checks in site.spec.ts. */
export const PAGES: string[] = ['/'];
```
- [ ] **Step 2: Create `tests/e2e/site.spec.ts`**

```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PAGES } from './pages';

const SUBJECT = /^Demo request$|^Quote request(: .+)?$|^Pilot program$/;

for (const path of PAGES) {
  test.describe(`page ${path}`, () => {
    test('has a title, a description, a canonical URL and one h1', async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(/Umbreonics/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{20,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://umbreonics.com${path}`);
      await expect(page.locator('h1')).toHaveCount(1);
    });

    test('has no accessibility violations', async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).analyze();
      const violations = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect(violations).toEqual([]);
    });

    test('does not scroll sideways on a 320px screen', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('offers a skip link as the first keyboard stop', async ({ page }) => {
      await page.goto(path);
      await page.keyboard.press('Tab');
      await expect(page.locator(':focus')).toHaveText('Skip to content');
    });

    test('sends every email link to the contact address with a known subject, and has no form', async ({ page }) => {
      await page.goto(path);
      const hrefs = await page.locator('a[href^="mailto:"]').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
      expect(hrefs.length).toBeGreaterThan(0);
      for (const href of hrefs) {
        const url = new URL(href);
        expect(url.pathname).toBe('contact@umbreonics.com');
        const subject = url.searchParams.get('subject');
        if (subject !== null) expect(subject).toMatch(SUBJECT);
      }
      await expect(page.locator('form')).toHaveCount(0);
    });

    test('loads nothing from any other site', async ({ page }) => {
      const outside: string[] = [];
      page.on('request', (request) => {
        if (new URL(request.url()).host !== '127.0.0.1:4321') outside.push(request.url());
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(outside).toEqual([]);
    });
  });
}
```
- [ ] **Step 3: Create `tests/e2e/home.spec.ts`**

```ts
import { expect, test } from '@playwright/test';

test.describe('home page', () => {
  test('says what Umbreonics is, when it goes live, and how to book a demo', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Private AI for your business, kept here in Florence.');
    const main = page.locator('main');
    await expect(main.getByText('Going live January 2027 · Taking five pilot businesses')).toBeVisible();
    await expect(main.getByRole('link', { name: 'Book a demo' }).first()).toHaveAttribute('href', 'mailto:contact@umbreonics.com?subject=Demo%20request');
    await expect(main.getByRole('link', { name: 'Get a quote', exact: true })).toHaveAttribute('href', 'mailto:contact@umbreonics.com?subject=Quote%20request');
  });

  test('shows the sections in order', async ({ page }) => {
    await page.goto('/');
    const headings = await page.locator('main h2').allTextContents();
    expect(headings).toEqual([
      'The barrier is not interest. It is trust.',
      'Three ways to start.',
      "From your files to your team's answers.",
      "Designed for businesses that hold other people's information.",
      'Between public AI and a server of your own.',
      'Five pilot businesses, early 2027.',
      'Tell us what your team spends time on.',
    ]);
  });

  test('gives the statistic its source', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main')).toContainText('Source: Bluevine, Small Business AI Trends Report 2026 (942 owners surveyed).');
  });

  test('invites pilots by email', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Apply to be a pilot' })).toHaveAttribute('href', 'mailto:contact@umbreonics.com?subject=Pilot%20program');
  });

  test('stacks the data flow on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    const boxes = await page.locator('.flow__node').evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().top));
    expect(boxes[0]).toBeLessThan(boxes[1]);
    expect(boxes[1]).toBeLessThan(boxes[2]);
  });
});
```
- [ ] **Step 4: Run them to see them fail**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/home.spec.ts`
Expected: FAIL: the build succeeds with no pages ("0 page(s) built"), so every test gets a 404.
- [ ] **Step 5: Create `src/pages/index.astro`**

```astro
---
import Button from '../components/Button.astro';
import Comparison from '../components/Comparison.astro';
import ContactBand from '../components/ContactBand.astro';
import FlowDiagram from '../components/FlowDiagram.astro';
import PilotCallout from '../components/PilotCallout.astro';
import ServiceCard from '../components/ServiceCard.astro';
import StatusChip from '../components/StatusChip.astro';
import BaseLayout from '../layouts/BaseLayout.astro';
import { content } from '../lib/content';
import { mailto, SUBJECTS } from '../lib/mail';
import { site } from '../lib/site';

const facts = [
  { label: 'Hardware', value: site.hardware.gpus },
  { label: 'GPU memory', value: `${site.hardware.memory} in total` },
  { label: 'Where it will run', value: 'Florence, South Carolina' },
  { label: 'Live from', value: site.launch },
];
---
<BaseLayout
  title="Umbreonics · Private AI for small businesses in Florence, SC"
  description={`Private AI for small businesses, on GPUs in Florence, South Carolina. Going live ${site.launch}; taking five pilot businesses now.`}
>
  <div class="container">
    <section class="hero" aria-labelledby="hero-heading">
      <StatusChip />
      <h1 id="hero-heading">Private AI for your business, kept here in Florence.</h1>
      <p class="lede">
        Umbreonics is building a private AI platform on its own GPUs in Florence, South Carolina. From
        {' '}{site.launch}, your team will get an assistant that answers from your own files, drafts the emails
        and quotes, and finishes routine work on a schedule. No request goes to an outside AI provider, and
        your data never trains anyone else's model.
      </p>
      <div class="hero__actions">
        <Button href={mailto(SUBJECTS.demo)}>Book a demo</Button>
        <Button href={mailto(SUBJECTS.quote)} variant="secondary">Get a quote</Button>
      </div>
      <dl class="facts">
        {facts.map((fact) => (
          <div><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
        ))}
      </dl>
    </section>

    <section class="section problem" aria-labelledby="problem-heading">
      <div class="problem__head">
        <p class="label">The problem</p>
        <h2 id="problem-heading">The barrier is not interest. It is trust.</h2>
      </div>
      <div class="problem__body">
        <p class="problem__stat"><strong>{site.problem.figure}</strong> {site.problem.claim}</p>
        <p class="problem__source">Source: {site.problem.source}.</p>
        <p>
          The tools are useful. Handing client ledgers, tax records, policy files and case notes to a
          third-party cloud is the part most owners do not want to do. Umbreonics is being built so you do not
          have to choose between useful and careful.
        </p>
      </div>
    </section>

    <section class="section" aria-labelledby="services-heading">
      <div class="section__head">
        <p class="label">Services</p>
        <h2 id="services-heading">Three ways to start.</h2>
        <p>All three go live in {site.launch}. Every business is quoted individually.</p>
      </div>
      <div class="cards">
        {content.services.map((service) => <ServiceCard service={service} />)}
      </div>
    </section>
  </div>

  <section class="dark band" aria-labelledby="how-heading">
    <div class="container band__inner">
      <div class="section__head">
        <p class="label">How it works</p>
        <h2 id="how-heading">From your files to your team's answers.</h2>
      </div>
      <FlowDiagram />
      <p class="band__note">
        When the platform goes live in {site.launch}, the whole stack will run on {site.hardware.gpus} GPUs
        in Florence, South Carolina. No outside AI provider is in the path, and nothing your business sends is
        used to train a model for anyone else. <a href="/how-it-works/">More on how it works</a>
      </p>
    </div>
  </section>

  <div class="container">
    <section class="section" aria-labelledby="who-heading">
      <div class="section__head">
        <p class="label">Who it is for</p>
        <h2 id="who-heading">Designed for businesses that hold other people's information.</h2>
      </div>
      <ul class="firms">
        {content.firms.map((firm) => (
          <li><h3 class="firms__name">{firm.name}</h3><p>{firm.line}</p></li>
        ))}
      </ul>
    </section>

    <section class="section" aria-labelledby="compare-heading">
      <div class="section__head">
        <p class="label">The alternatives</p>
        <h2 id="compare-heading">Between public AI and a server of your own.</h2>
        <p>Public AI is easy but sends your data away. Your own server keeps it in-house but needs expertise and a large up-front cost. Umbreonics sits between them.</p>
      </div>
      <Comparison />
    </section>

    <div class="section"><PilotCallout /></div>
    <div class="section"><ContactBand /></div>
  </div>
</BaseLayout>

<style>
  .hero { display: grid; gap: var(--space-5); padding-top: clamp(var(--space-7), 8vw, 5.9rem); }
  .hero h1 { max-width: 15em; }
  .hero__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); padding-top: var(--space-2); }
  .facts {
    display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: var(--space-7) 0 0;
    border-top: 1px solid var(--color-line); padding-top: var(--space-5);
  }
  .facts div { border-left: 1px solid var(--color-line); padding-inline: var(--space-5) var(--space-3); }
  .facts div:first-child { border-left: 0; padding-left: 0; }
  .facts dt {
    font-family: var(--font-mono); font-weight: 700; font-size: 0.625rem;
    letter-spacing: var(--label-tracking); text-transform: uppercase; color: var(--color-text);
  }
  .facts dd { margin: var(--space-1) 0 0; font-family: var(--font-display); font-weight: 700; color: var(--color-heading); }

  .problem { grid-template-columns: minmax(0, 18.5rem) minmax(0, 1fr); gap: var(--space-5) clamp(var(--space-6), 6vw, 4.4rem); }
  .problem__head { display: grid; gap: var(--space-4); align-content: start; }
  .problem__body { display: grid; gap: var(--space-4); max-width: 42rem; }
  .problem__stat {
    padding-left: var(--space-5); border-left: 2px solid var(--color-accent);
    font-family: var(--font-display); font-weight: 700; font-size: clamp(1.375rem, 3vw, 1.8rem);
    line-height: 1.42; letter-spacing: -0.016em; color: var(--color-heading);
  }
  .problem__source { padding-left: var(--space-5); font-family: var(--font-mono); font-size: 0.75rem; }

  .cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-5); }

  .band { margin-top: var(--space-8); }
  .band__inner { display: grid; gap: var(--space-7); padding-block: var(--space-8); }
  .band__note {
    border-top: 1px solid rgb(184 195 207 / 0.16); padding-top: var(--space-5);
    font-size: 0.9375rem; max-width: 56rem;
  }

  .firms {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 var(--space-7);
    list-style: none; padding: 0;
  }
  .firms li { display: grid; gap: var(--space-2); align-content: start; border-top: 1px solid var(--color-line); padding: var(--space-5) 0 var(--space-6); }
  .firms__name { font-size: 1.0625rem; }
  .firms p { font-size: 0.9375rem; }

  @media (max-width: 52rem) {
    .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5) 0; }
    .facts div:nth-child(3) { border-left: 0; padding-left: 0; }
    .problem { grid-template-columns: 1fr; }
    .cards, .firms { grid-template-columns: 1fr; }
  }
  @media (max-width: 26rem) {
    .facts { grid-template-columns: 1fr; }
    .facts div { border-left: 0; padding-left: 0; }
  }
</style>
```
- [ ] **Step 6: Run them to see them pass**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/home.spec.ts`
Expected: `11 passed`.
- [ ] **Step 7: Look at it**

Run `npm run preview` and open http://127.0.0.1:4321/ at desktop width and at 360px. It should
match mockup direction B ("Paper"): a light page, the status chip above the headline, the facts row,
the statistic with its source, three service cards, one dark band for how it works, six firm tiles,
three comparison cards, the sand pilot callout and the contact band. Stop the server when done.
- [ ] **Step 8: Commit**

```bash
git add src/pages/index.astro tests/e2e/pages.ts tests/e2e/site.spec.ts tests/e2e/home.spec.ts
git commit -m "Add the home page

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 11: Services page

**Files:**
- Create: `src/pages/services.astro`
- Modify: `tests/e2e/pages.ts`
- Test: `tests/e2e/services.spec.ts`

Each service gets its own quote link, named for screen readers, and a short "How pricing works" section with no amounts.

- [ ] **Step 1: Create `tests/e2e/services.spec.ts`** (the failing test)

```ts
import { expect, test } from '@playwright/test';

test('the Services page quotes each service by name', async ({ page }) => {
  await page.goto('/services/');
  for (const name of ['Umbreonics Workspace', 'Private Inference API', 'Launch Package']) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    await expect(page.getByRole('link', { name: `Get a quote for ${name}` })).toHaveAttribute(
      'href',
      `mailto:contact@umbreonics.com?subject=${encodeURIComponent(`Quote request: ${name}`)}`,
    );
  }
  await expect(page.getByRole('heading', { level: 2, name: 'How pricing works' })).toBeVisible();
});
```
- [ ] **Step 2: Add `/services/` to `tests/e2e/pages.ts`**

```ts
/** Every page the site builds (except the 404 page), for the site-wide checks in site.spec.ts. */
export const PAGES: string[] = ['/', '/services/'];
```
- [ ] **Step 3: Run them to see them fail**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/services.spec.ts`
Expected: FAIL: `/services/` returns 404.
- [ ] **Step 4: Create `src/pages/services.astro`**

```astro
---
import ContactBand from '../components/ContactBand.astro';
import PilotCallout from '../components/PilotCallout.astro';
import ServiceCard from '../components/ServiceCard.astro';
import BaseLayout from '../layouts/BaseLayout.astro';
import { content } from '../lib/content';
import { site } from '../lib/site';
---
<BaseLayout
  title="Services · Umbreonics"
  description="Umbreonics Workspace, the Private Inference API and the Launch Package: private AI for small businesses, quoted for each business."
>
  <div class="container">
    <section class="page-head" aria-labelledby="page-heading">
      <p class="label">Services</p>
      <h1 id="page-heading">Three ways to bring private AI into your business.</h1>
      <p class="lede">
        All three run on our own hardware in Florence and go live in {site.launch}. Most businesses start
        with Workspace and the Launch Package; the API is for teams with a developer or a tool that needs one.
      </p>
    </section>

    <div class="services">
      {content.services.map((service) => <ServiceCard service={service} level="h2" full />)}
    </div>

    <section class="section pricing" aria-labelledby="pricing-heading">
      <h2 id="pricing-heading">How pricing works</h2>
      <div class="prose">
        <p>Every business is quoted individually, after a short conversation about what it needs.</p>
        <ul>
          <li><strong>Workspace</strong> is one flat monthly price for the whole business, not a price per seat, so adding people does not raise the bill.</li>
          <li><strong>The Private Inference API</strong> is billed by use.</li>
          <li><strong>The Launch Package</strong> is a fixed scope, quoted once.</li>
        </ul>
      </div>
    </section>

    <div class="section"><PilotCallout /></div>
    <div class="section"><ContactBand /></div>
  </div>
</BaseLayout>

<style>
  .page-head { display: grid; gap: var(--space-5); padding-top: clamp(var(--space-7), 8vw, 5.9rem); max-width: 50rem; }
  .services { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-5); padding-top: var(--space-7); }
  .pricing { max-width: var(--measure); }
  @media (max-width: 52rem) {
    .services { grid-template-columns: 1fr; }
  }
</style>
```
- [ ] **Step 5: Run them to see them pass**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/services.spec.ts`
Expected: `13 passed`.
- [ ] **Step 6: Commit**

```bash
git add src/pages/services.astro tests/e2e/pages.ts tests/e2e/services.spec.ts
git commit -m "Add the services page

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 12: How it works page

**Files:**
- Create: `src/pages/how-it-works.astro`
- Modify: `tests/e2e/pages.ts`
- Test: `tests/e2e/how-it-works.spec.ts`

The hardware is stated as arriving for the January 2027 launch. Software is named, but nothing suggests an NVIDIA partnership.

- [ ] **Step 1: Create `tests/e2e/how-it-works.spec.ts`** (the failing test)

```ts
import { expect, test } from '@playwright/test';

test('the How it works page gives the hardware and when it arrives', async ({ page }) => {
  await page.goto('/how-it-works/');
  const main = page.locator('main');
  await expect(main).toContainText('4 × NVIDIA RTX PRO 6000 Blackwell');
  await expect(main).toContainText('384 GB in total');
  await expect(main).toContainText('Arriving for the January 2027 launch');
  await expect(main).toContainText('No outside AI provider sees it.');
});
```
- [ ] **Step 2: Add `/how-it-works/` to `tests/e2e/pages.ts`**

```ts
/** Every page the site builds (except the 404 page), for the site-wide checks in site.spec.ts. */
export const PAGES: string[] = ['/', '/services/', '/how-it-works/'];
```
- [ ] **Step 3: Run them to see them fail**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/how-it-works.spec.ts`
Expected: FAIL: `/how-it-works/` returns 404.
- [ ] **Step 4: Create `src/pages/how-it-works.astro`**

```astro
---
import ContactBand from '../components/ContactBand.astro';
import FlowDiagram from '../components/FlowDiagram.astro';
import BaseLayout from '../layouts/BaseLayout.astro';
import { site } from '../lib/site';

const hardware = [
  { label: 'GPUs', value: site.hardware.gpus },
  { label: 'GPU memory', value: `${site.hardware.memory} in total` },
  { label: 'Where', value: 'Florence, South Carolina' },
  { label: 'Status', value: `Arriving for the ${site.launch} launch` },
];
const software = [
  { label: 'Models', value: 'Open-weight language models, such as gpt-oss-120b, which fits on a single one of the four GPUs.' },
  { label: 'Serving', value: 'vLLM and TensorRT-LLM, open-source software that runs the models on the GPUs.' },
  { label: 'Your documents', value: "A search index over each customer's own documents, so answers can cite the file they came from." },
  { label: 'Fine-tuning', value: "Fine-tuning on a customer's own data, where it makes the work better." },
  { label: 'Upgrades', value: 'When better open-weight models are released, customers move to them without changing tools.' },
];
---
<BaseLayout
  title="How it works · Umbreonics"
  description={`How Umbreonics keeps a business's data on its own GPUs in Florence, South Carolina: the data flow, the promises, the hardware and the software. Going live ${site.launch}.`}
>
  <div class="container">
    <section class="page-head" aria-labelledby="page-heading">
      <p class="label">How it works</p>
      <h1 id="page-heading">Your data stays on our hardware.</h1>
      <p class="lede">
        Umbreonics will answer your team's questions and do its routine work on GPUs we own in Florence,
        South Carolina, from {site.launch}. Here is what goes in, where it is processed, and what comes back.
      </p>
    </section>
  </div>

  <section class="dark band" aria-labelledby="flow-heading">
    <div class="container band__inner">
      <h2 id="flow-heading" class="visually-hidden">The data flow</h2>
      <FlowDiagram />
    </div>
  </section>

  <div class="container">
    <section class="section" aria-labelledby="promises-heading">
      <div class="section__head">
        <p class="label">Two promises</p>
        <h2 id="promises-heading">What we will never do with your data.</h2>
      </div>
      <ul class="promises">
        <li>
          <h3>No outside AI provider sees it.</h3>
          <p>Every request is handled on our own GPUs in Florence. Nothing is passed to a public AI service.</p>
        </li>
        <li>
          <h3>It never trains anyone else's model.</h3>
          <p>A model fine-tuned on your data is used for your business only.</p>
        </li>
      </ul>
    </section>

    <section class="section" aria-labelledby="hardware-heading">
      <div class="section__head">
        <p class="label">The hardware</p>
        <h2 id="hardware-heading">Four Blackwell GPUs, owned, not rented.</h2>
        <p>Owning the hardware is what lets us charge one flat price per business and keep every customer's data on machines we control.</p>
      </div>
      <dl class="specs">
        {hardware.map((row) => <div><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
      </dl>
    </section>

    <section class="section" aria-labelledby="software-heading">
      <div class="section__head">
        <p class="label">The software</p>
        <h2 id="software-heading">Open models, kept up to date.</h2>
      </div>
      <dl class="specs">
        {software.map((row) => <div><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
      </dl>
    </section>

    <div class="section"><ContactBand /></div>
  </div>
</BaseLayout>

<style>
  .page-head { display: grid; gap: var(--space-5); padding-top: clamp(var(--space-7), 8vw, 5.9rem); max-width: 50rem; }
  .band { margin-top: var(--space-7); }
  .band__inner { padding-block: var(--space-8); }
  .promises { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5); list-style: none; padding: 0; }
  .promises li {
    display: grid; gap: var(--space-2); align-content: start;
    background: var(--color-card); border: 1px solid var(--color-line); border-radius: var(--radius); padding: var(--space-6) var(--space-5);
  }
  .specs { display: grid; margin: 0; max-width: 56rem; }
  .specs div { display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: var(--space-4); border-top: 1px solid var(--color-line); padding-block: var(--space-4); }
  .specs dt {
    font-family: var(--font-mono); font-weight: 700; font-size: 0.6875rem;
    letter-spacing: var(--label-tracking); text-transform: uppercase; color: var(--color-text); padding-top: 0.2em;
  }
  .specs dd { margin: 0; color: var(--color-heading); }
  @media (max-width: 52rem) {
    .promises { grid-template-columns: 1fr; }
    .specs div { grid-template-columns: 1fr; gap: var(--space-1); }
  }
</style>
```
- [ ] **Step 5: Run them to see them pass**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/how-it-works.spec.ts`
Expected: `19 passed`.
- [ ] **Step 6: Commit**

```bash
git add src/pages/how-it-works.astro tests/e2e/pages.ts tests/e2e/how-it-works.spec.ts
git commit -m "Add the how it works page

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 13: About page

**Files:**
- Create: `src/pages/about.astro`
- Modify: `tests/e2e/pages.ts`
- Test: `tests/e2e/about.spec.ts`

The founder and the timeline. No link to any personal site.

- [ ] **Step 1: Create `tests/e2e/about.spec.ts`** (the failing test)

```ts
import { expect, test } from '@playwright/test';

test('the About page names the founder and the timeline, and links nowhere personal', async ({ page }) => {
  await page.goto('/about/');
  const main = page.locator('main');
  await expect(page.getByRole('heading', { level: 2, name: 'Blake Bailey' })).toBeVisible();
  await expect(main.locator('.timeline li')).toHaveCount(4);
  const external = await main.locator('a[href^="http"]').count();
  expect(external).toBe(0);
});
```
- [ ] **Step 2: Add `/about/` to `tests/e2e/pages.ts`**

```ts
/** Every page the site builds (except the 404 page), for the site-wide checks in site.spec.ts. */
export const PAGES: string[] = ['/', '/services/', '/how-it-works/', '/about/'];
```
- [ ] **Step 3: Run them to see them fail**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/about.spec.ts`
Expected: FAIL: `/about/` returns 404.
- [ ] **Step 4: Create `src/pages/about.astro`**

```astro
---
import ContactBand from '../components/ContactBand.astro';
import BaseLayout from '../layouts/BaseLayout.astro';
import { content } from '../lib/content';
import { site } from '../lib/site';
---
<BaseLayout
  title="About · Umbreonics"
  description={`Umbreonics LLC is a Florence, South Carolina company building private AI for small businesses. Founded by ${site.founder}; going live ${site.launch}.`}
>
  <div class="container">
    <section class="page-head" aria-labelledby="page-heading">
      <p class="label">About</p>
      <h1 id="page-heading">A Florence company, building private AI for local businesses.</h1>
      <p class="lede">
        {site.legalName} is a South Carolina company based in Florence. It is building private AI for small
        businesses that handle client data, on hardware it owns and runs itself.
      </p>
    </section>

    <section class="section founder" aria-labelledby="founder-heading">
      <div class="section__head">
        <p class="label">Founder</p>
        <h2 id="founder-heading">{site.founder}</h2>
      </div>
      <div class="prose">
        <p>
          Blake designed the Umbreonics platform and is building it himself: four GPUs, a Threadripper PRO
          workstation and custom liquid cooling. He will run it from Florence, so the person who answers your
          email is the person who runs the hardware.
        </p>
        <p>
          His background is in vehicle telemetry, CAN bus reverse engineering and the Python automation and
          data tooling behind the product.
        </p>
      </div>
    </section>

    <section class="section" aria-labelledby="timeline-heading">
      <div class="section__head">
        <p class="label">Where we are</p>
        <h2 id="timeline-heading">Going live in {site.launch}.</h2>
      </div>
      <ol class="timeline">
        {content.timeline.map((step) => (
          <li>
            <p class="timeline__when">{step.when}</p>
            <h3 class="timeline__what">{step.what}</h3>
            <p>{step.detail}</p>
          </li>
        ))}
      </ol>
    </section>

    <div class="section"><ContactBand /></div>
  </div>
</BaseLayout>

<style>
  .page-head { display: grid; gap: var(--space-5); padding-top: clamp(var(--space-7), 8vw, 5.9rem); max-width: 50rem; }
  .timeline { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-5); list-style: none; padding: 0; }
  .timeline li { display: grid; gap: var(--space-2); align-content: start; border-top: 2px solid var(--color-line-strong); padding-top: var(--space-4); }
  .timeline__when {
    font-family: var(--font-mono); font-weight: 700; font-size: 0.6875rem;
    letter-spacing: var(--label-tracking); text-transform: uppercase; color: var(--color-accent);
  }
  .timeline__what { font-size: 1.125rem; }
  .timeline p:last-child { font-size: 0.9375rem; }
  @media (max-width: 52rem) {
    .timeline { grid-template-columns: 1fr; }
  }
</style>
```
- [ ] **Step 5: Run them to see them pass**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/about.spec.ts`
Expected: `25 passed`.
- [ ] **Step 6: Commit**

```bash
git add src/pages/about.astro tests/e2e/pages.ts tests/e2e/about.spec.ts
git commit -m "Add the about page

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 14: Contact and Privacy pages

**Files:**
- Create: `src/pages/contact.astro`, `src/pages/privacy.astro`
- Modify: `tests/e2e/pages.ts`
- Test: `tests/e2e/contact.spec.ts`, `tests/e2e/privacy.spec.ts`

The Privacy page says plainly that GitHub Pages hosts the site and that mail to the contact address
passes through Cloudflare to a Gmail inbox (spec section 2). It never shows a personal address.

- [ ] **Step 1: Create `tests/e2e/contact.spec.ts`** (the failing test)

```ts
import { expect, test } from '@playwright/test';

test('the Contact page gives the address and the three requests', async ({ page }) => {
  await page.goto('/contact/');
  const main = page.locator('main');
  await expect(main.getByRole('link', { name: 'contact@umbreonics.com' })).toHaveAttribute('href', 'mailto:contact@umbreonics.com');
  await expect(main.getByRole('link', { name: 'Book a demo' })).toHaveAttribute('href', /subject=Demo%20request$/);
  await expect(main.getByRole('link', { name: 'Get a quote' })).toHaveAttribute('href', /subject=Quote%20request$/);
  await expect(main.getByRole('link', { name: 'Apply to be a pilot' })).toHaveAttribute('href', /subject=Pilot%20program$/);
});
```
- [ ] **Step 2: Create `tests/e2e/privacy.spec.ts`** (the failing test)

```ts
import { expect, test } from '@playwright/test';

test('the Privacy page says what happens to visitors and to email', async ({ page }) => {
  await page.goto('/privacy/');
  const main = page.locator('main');
  await expect(main).toContainText('sets no cookies, runs no analytics and loads nothing from other companies');
  await expect(main).toContainText('GitHub Pages');
  await expect(main).toContainText("Cloudflare's email routing");
});
```
- [ ] **Step 3: Add both pages to `tests/e2e/pages.ts`**

```ts
/** Every page the site builds (except the 404 page), for the site-wide checks in site.spec.ts. */
export const PAGES: string[] = ['/', '/services/', '/how-it-works/', '/about/', '/contact/', '/privacy/'];
```
- [ ] **Step 4: Run them to see them fail**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/contact.spec.ts tests/e2e/privacy.spec.ts`
Expected: FAIL: both pages return 404.
- [ ] **Step 5: Create `src/pages/contact.astro`**

```astro
---
import Button from '../components/Button.astro';
import BaseLayout from '../layouts/BaseLayout.astro';
import { mailto, SUBJECTS } from '../lib/mail';
import { site } from '../lib/site';
---
<BaseLayout
  title="Contact · Umbreonics"
  description={`Email ${site.email} to book a demo, ask for a quote or apply to be one of five pilot businesses. Based in Florence, SC.`}
>
  <div class="container contact">
    <section class="page-head" aria-labelledby="page-heading">
      <p class="label">Contact</p>
      <h1 id="page-heading">Tell us about your business.</h1>
      <p class="lede">Email is the way to reach us. We will reply to set up a demo or put together a quote.</p>
    </section>

    <p class="contact__address"><a href={`mailto:${site.email}`}>{site.email}</a></p>

    <div class="contact__actions">
      <Button href={mailto(SUBJECTS.demo)}>Book a demo</Button>
      <Button href={mailto(SUBJECTS.quote)} variant="secondary">Get a quote</Button>
      <Button href={mailto(SUBJECTS.pilot)} variant="secondary">Apply to be a pilot</Button>
    </div>

    <section class="contact__include" aria-labelledby="include-heading">
      <h2 id="include-heading">What to include</h2>
      <ul class="ticks">
        <li>The kind of business you run.</li>
        <li>Roughly how many people would use it.</li>
        <li>What you would like AI to help with.</li>
      </ul>
    </section>

    <p>Based in {site.location}. Setup is on site in the Florence area, or remote.</p>
  </div>
</BaseLayout>

<style>
  .contact { display: grid; gap: var(--space-6); max-width: 50rem; }
  .page-head { display: grid; gap: var(--space-5); padding-top: clamp(var(--space-7), 8vw, 5.9rem); }
  .contact__address { font-family: var(--font-display); font-weight: 700; font-size: var(--step-3); overflow-wrap: anywhere; }
  .contact__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }
  .contact__include { display: grid; gap: var(--space-3); }
  .contact__include h2 { font-size: var(--step-2); }
</style>
```
- [ ] **Step 6: Create `src/pages/privacy.astro`**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { site } from '../lib/site';
---
<BaseLayout title="Privacy · Umbreonics" description="What umbreonics.com and its contact address do with your data: no cookies, no analytics, nothing loaded from other companies.">
  <div class="container">
    <article class="privacy prose">
      <p class="label">Privacy</p>
      <h1>Privacy</h1>
      <p>
        This site sets no cookies, runs no analytics and loads nothing from other companies. Its fonts are
        served from umbreonics.com itself.
      </p>
      <p>
        The site is hosted on GitHub Pages. GitHub may record visitors' IP addresses for security, as its
        {' '}<a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">privacy statement</a> describes.
      </p>
      <p>
        Email you send to <a href={`mailto:${site.email}`}>{site.email}</a> passes through Cloudflare's email
        routing and is delivered to a Gmail inbox that only Umbreonics reads. We use it only to reply to you.
      </p>
      <p>{site.legalName}, {site.location}.</p>
    </article>
  </div>
</BaseLayout>

<style>
  .privacy { padding-top: clamp(var(--space-7), 8vw, 5.9rem); }
  .privacy h1 { font-size: var(--step-3); }
</style>
```
- [ ] **Step 7: Run them to see them pass**

Run: `npx astro build && npx playwright test tests/e2e/site.spec.ts tests/e2e/contact.spec.ts tests/e2e/privacy.spec.ts`
Expected: `38 passed`.
- [ ] **Step 8: Commit**

```bash
git add src/pages/contact.astro src/pages/privacy.astro tests/e2e/pages.ts tests/e2e/contact.spec.ts tests/e2e/privacy.spec.ts
git commit -m "Add the contact and privacy pages

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 15: 404 page

**Files:**
- Create: `src/pages/404.astro`
- Test: `tests/e2e/not-found.spec.ts`

- [ ] **Step 1: Create `tests/e2e/not-found.spec.ts`** (the failing test)

```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('a missing page answers 404 with a way back', async ({ page }) => {
  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page does not exist.');
  await expect(page.getByRole('link', { name: 'Back to the start' })).toHaveAttribute('href', '/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx astro build && npx playwright test tests/e2e/not-found.spec.ts`
Expected: FAIL: the server falls back to a plain "Not found" with no heading.
- [ ] **Step 3: Create `src/pages/404.astro`**

```astro
---
import Button from '../components/Button.astro';
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="Page not found · Umbreonics" description="This page does not exist. Go back to the start, or get in touch.">
  <div class="container not-found">
    <p class="label">404</p>
    <h1>This page does not exist.</h1>
    <p class="lede">The link may be old, or the address mistyped.</p>
    <div class="not-found__actions">
      <Button href="/">Back to the start</Button>
      <Button href="/contact/" variant="secondary">Contact</Button>
    </div>
  </div>
</BaseLayout>

<style>
  .not-found { display: grid; gap: var(--space-5); padding-top: clamp(var(--space-7), 8vw, 5.9rem); max-width: 50rem; }
  .not-found__actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }
</style>
```
- [ ] **Step 4: Run the whole suite**

Run: `npx astro build && npx playwright test`
Expected: `47 passed`: the whole browser suite.
- [ ] **Step 5: Commit**

```bash
git add src/pages/404.astro tests/e2e/not-found.spec.ts
git commit -m "Add the 404 page

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

## Phase 4: Checks, image and CI

### Task 16: Content check

**Files:**
- Create: `scripts/lib/content-rules.mjs`, `scripts/check-content.mjs`
- Test: `tests/unit/content-rules.test.ts`

The rules from spec section 7. The script prints file, line and rule for each problem, never the
matched text. Test strings that would trip a rule in a scanned file are split (`'blakells' + '.dev'`);
tests are not scanned, but the habit keeps such strings out of the sources too.

- [ ] **Step 1: Create `tests/unit/content-rules.test.ts`** (the failing test)

```ts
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

  it('flags phone numbers and tel: links, but not dates or counts', () => {
    expect(ids('call (555) 010-0199')).toEqual(['phone']);
    expect(ids('<a href="tel:+15550100199">')).toEqual(['phone']);
    expect(ids('October 2026, 384 GB, 4 × RTX PRO 6000')).toEqual([]);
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
```
- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run tests/unit/content-rules.test.ts`
Expected: FAIL, because `scripts/lib/content-rules.mjs` does not exist yet.
- [ ] **Step 3: Create `scripts/lib/content-rules.mjs`**

```js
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
    pattern: /tel:|\(\d{3}\)\s?\d{3}[-.\s‑]\d{4}\b|\b\d{3}[-.‑]\d{3}[-.‑]\d{4}\b/gi,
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
```
- [ ] **Step 4: Create `scripts/check-content.mjs`**

```js
// Applies the content rules to the site's sources and the built pages.
// Prints file, line and rule for each problem, never the matched text.
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { findViolations, visibleText } from './lib/content-rules.mjs';

const TEXT = new Set(['.astro', '.ts', '.mjs', '.js', '.css', '.md', '.yaml', '.yml', '.json', '.svg', '.html', '.xml', '.txt']);

/** @param {string} dir @returns {AsyncGenerator<string>} */
async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

if (!existsSync('dist')) {
  console.error('Run `npm run build` first: the check reads dist/.');
  process.exit(1);
}

/** @type {string[]} */
const problems = [];
let files = 0;
for (const dir of ['src', 'public', 'dist']) {
  for await (const file of walk(dir)) {
    if (!TEXT.has(extname(file))) continue;
    files++;
    const raw = await readFile(file, 'utf8');
    for (const v of findViolations(raw)) problems.push(`${file}:${v.line}: ${v.message} [${v.rule}]`);
    if (extname(file) === '.html') {
      for (const v of findViolations(visibleText(raw))) problems.push(`${file} (visible text): ${v.message} [${v.rule}]`);
    }
  }
}

if (problems.length > 0) {
  console.error(`Content check failed:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`Content check passed: ${files} files.`);
```
- [ ] **Step 5: Run it to see it pass**

Run: `npx vitest run tests/unit/content-rules.test.ts && npm run build && npm run check:content`
Expected: `Tests  9 passed (9)`, then `Content check passed:` with a file count.
- [ ] **Step 6: Commit**

```bash
git add scripts/lib/content-rules.mjs scripts/check-content.mjs tests/unit/content-rules.test.ts
git commit -m "Add the content check

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 17: HTML validation, link check and Lighthouse

**Files:**
- Create: `.htmlvalidate.json`, `lighthouserc.json`

Lighthouse runs three times per page and asserts on the best run, so one cold run on a CI machine
cannot fail the build (this happened on blakells.dev).

- [ ] **Step 1: Create `.htmlvalidate.json`**

```json
{
  "extends": ["html-validate:recommended"],
  "rules": {
    "void-style": "off"
  }
}
```
- [ ] **Step 2: Create `lighthouserc.json`**

```json
{
  "ci": {
    "collect": {
      "staticDistDir": "./dist",
      "url": [
        "http://localhost/",
        "http://localhost/services/",
        "http://localhost/how-it-works/"
      ],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.95 }],
        "categories:accessibility": ["error", { "minScore": 1 }]
      }
    },
    "upload": { "target": "filesystem", "outputDir": ".lighthouseci" }
  }
}
```
- [ ] **Step 3: Run every check**

Run: `npm run check`
Expected: every step passes: 0 type errors, `Tests  39 passed (39)`, the content check, no HTML errors, the link scan, `47 passed`, and Lighthouse `All results processed!` with no failed assertions.
- [ ] **Step 4: Commit**

```bash
git add .htmlvalidate.json lighthouserc.json
git commit -m "Add HTML validation, the link check and Lighthouse

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 18: Social preview image

**Files:**
- Create: `scripts/make-og.mjs`, `public/og.png` (generated)

`BaseLayout` already points `og:image` at `/og.png`.

- [ ] **Step 1: Create `scripts/make-og.mjs`**

```js
// Renders public/og.png, the 1200 × 630 image shown when a link to the site is shared.
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { parse } from 'yaml';

const site = parse(await readFile('src/data/site.yaml', 'utf8'));
const mark = (await readFile('public/favicon.svg', 'utf8')).replace('<svg ', '<svg width="132" height="132" ');
const font = async (file) => (await readFile(`node_modules/@fontsource/${file}`)).toString('base64');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: 'Space Grotesk'; font-weight: 700; src: url(data:font/woff2;base64,${await font('space-grotesk/files/space-grotesk-latin-700-normal.woff2')}) format('woff2'); }
  @font-face { font-family: 'Inter'; font-weight: 400; src: url(data:font/woff2;base64,${await font('inter/files/inter-latin-400-normal.woff2')}) format('woff2'); }
  @font-face { font-family: 'JetBrains Mono'; font-weight: 700; src: url(data:font/woff2;base64,${await font('jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2')}) format('woff2'); }
  body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 0 96px;
    display: grid; align-content: center; gap: 30px; background: #f3f1ec; color: #4a5260; }
  .brand { display: flex; align-items: center; gap: 30px; }
  h1 { margin: 0; font: 700 96px 'Space Grotesk'; letter-spacing: -0.03em; color: #121821; }
  .line { font: 400 36px/1.35 Inter; max-width: 900px; }
  .status { font: 700 22px 'JetBrains Mono'; letter-spacing: .12em; text-transform: uppercase; color: #1f6f62; }
</style></head><body>
  <div class="brand">${mark}<h1>${escape(site.name)}</h1></div>
  <div class="line">Private AI for small businesses, on GPUs in Florence, South Carolina.</div>
  <div class="status">${escape(site.status)}</div>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.screenshot({ path: 'public/og.png' });
} finally {
  await browser.close();
}
console.log('Wrote public/og.png');
```
- [ ] **Step 2: Render it**

Run: `npm run make:og`
Expected: `Wrote public/og.png`, a 1200 × 630 image: the mark and "Umbreonics" on paper, the line "Private AI for small businesses, on GPUs in Florence, South Carolina." and the status line in dark teal.
- [ ] **Step 3: Look at it**

Open `public/og.png` and check the text is sharp, nothing is clipped, and the status line matches
`src/data/site.yaml`.
- [ ] **Step 4: Commit**

```bash
git add scripts/make-og.mjs public/og.png
git commit -m "Add the social preview image

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 19: CI and README

**Files:**
- Create: `.github/workflows/ci.yml`, `README.md`

The workflow is the one blakells.dev uses: build once, run every check, and deploy that same build
only on a push to `main`.

- [ ] **Step 1: Create `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run check:types
      - run: npm run test:unit
      - run: npm run build
      - run: npm run check:content
      - run: npm run check:html
      - run: npm run check:links
      - run: npm run test:e2e
      - run: npm run check:lighthouse
      - if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        uses: actions/upload-pages-artifact@v5
        with:
          path: dist

  deploy:
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    needs: build
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```
- [ ] **Step 2: Create `README.md`**

````markdown
# umbreonics.com

The website of Umbreonics LLC: private AI for small businesses, on GPUs in Florence, South Carolina.

A static [Astro](https://astro.build) site, deployed to GitHub Pages by GitHub Actions after every check passes.

```sh
npm ci
npx playwright install chromium
npm run build      # build into dist/
npm run preview    # serve dist/ at http://127.0.0.1:4321/
npm run check      # every check CI runs
```

- `src/data/site.yaml` holds the facts used on more than one page, including the launch status line.
- `src/data/content.yaml` holds the services, the data flow, the firms, the comparison and the timeline.
- `npm run make:og` redraws `public/og.png` after the name or status line changes.
- The content check (`scripts/check-content.mjs`) fails the build on prices, phone numbers, personal
  email addresses, testimonials, claimed NVIDIA partnerships and placeholders.
````
- [ ] **Step 3: Run every check once more**

Run: `npm run check`
Expected: every step passes, as in Task 17.
- [ ] **Step 4: Commit**

```bash
git add .github/workflows/ci.yml README.md
git commit -m "Add CI and the README

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

## Phase 5: Review and launch

### Task 20: Blake's local review

- [ ] **Step 1:** Run `npm run build && npm run preview` and give Blake http://127.0.0.1:4321/.
- [ ] **Step 2:** Blake reads every page at desktop and phone width, especially the About copy and the
  pilot wording. Apply his changes with their tests, rerun `npm run check`, and commit.

Every step below is outward-facing. Do each only after Blake says yes to that step at the time.

### Task 21: Repository

- [ ] **Step 1:** Create the public repository and push `main`:

```bash
gh repo create Blakells/umbreonics-site --public --source . --remote origin --push
```

Expected: the repository exists with `main` as its default branch. The CI run starts; its deploy job
fails until Task 22, which is expected.

### Task 22: Pages from GitHub Actions

- [ ] **Step 1:** Switch Pages to the workflow source:

```bash
gh api -X POST repos/Blakells/umbreonics-site/pages -f build_type=workflow
```

- [ ] **Step 2:** Re-run the failed deploy, keeping the push event: `gh run rerun <run id> --failed`.
  If it is refused because the `github-pages` environment does not allow `main`, add the rule and
  re-run again:

```bash
gh api -X POST repos/Blakells/umbreonics-site/environments/github-pages/deployment-branch-policies -f name=main -f type=branch
```

Expected: the deploy job passes and the site answers at `https://blakells.github.io/umbreonics-site/`
(its styles only look right once the custom domain is set, because the site uses root paths).

### Task 23: Domain verification and DNS (Blake, in his dashboards)

- [ ] **Step 1:** In GitHub, Settings → Pages → Verified domains → Add a domain → `umbreonics.com`.
  GitHub shows a `TXT` record named `_github-pages-challenge-Blakells.umbreonics.com`; Blake adds it in
  Cloudflare and clicks Verify.
- [ ] **Step 2:** In Cloudflare DNS for `umbreonics.com`, Blake adds, all **DNS only** (grey cloud):

| Type | Name | Content |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `blakells.github.io` |

- [ ] **Step 3:** Confirm with `dig +short umbreonics.com A` and `dig +short umbreonics.com AAAA`:
  only GitHub's addresses, never Cloudflare's (`104.21.*`, `172.67.*`, `2606:4700:*`).

### Task 24: Custom domain and HTTPS

- [ ] **Step 1:** Only after Task 23's records resolve, set the custom domain:

```bash
gh api -X PUT repos/Blakells/umbreonics-site/pages -f cname=umbreonics.com
```

- [ ] **Step 2:** Wait for the certificate (`gh api repos/Blakells/umbreonics-site/pages --jq .https_certificate.state`
  reaches `approved`). If it stays empty, remove the domain (`-F cname=null`) and set it again; on
  blakells.dev that made GitHub request the certificate at once.
- [ ] **Step 3:** Enforce HTTPS:

```bash
gh api -X PUT repos/Blakells/umbreonics-site/pages -F https_enforced=true
```

Expected: `https://umbreonics.com/` answers 200; `http://`, `www` and the github.io address redirect to it.

### Task 25: Email and the live read-through

- [ ] **Step 1 (Blake):** In Cloudflare, Email → Email Routing for `umbreonics.com`: enable it (Cloudflare
  adds its MX, SPF and DKIM records), add `contact@umbreonics.com` forwarding to his inbox, and send a
  test email from another account.
- [ ] **Step 2:** Read every page on `https://umbreonics.com` at desktop and phone width, click every call
  to action, run the link checker against the live site, and confirm the social preview image loads.
