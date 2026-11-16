# Umbreonics site: design

Date: 2026-11-16. Status: design approved by Blake on 2026-11-16; this written spec awaits his review.
Nothing is built yet.

This is the design for umbreonics.com, the website of Umbreonics LLC, Blake Bailey's company in
Florence, South Carolina. It was agreed question by question during brainstorming (audience, pricing,
contact, launch wording, the founder, hosting, the look and the page list). This document records
those decisions so the build plan can be written from it.

This repository is public. Nothing in it may record business details Blake has not chosen to
publish: no prices, no discount amounts, no costs or projections, and no part of the pitch deck
beyond what the site itself says. The deck stays outside the repository.

## 1. Purpose

A site for customers: owners of small businesses in Florence and the Pee Dee region that handle
client data (accounting and tax practices, law offices, insurance agencies, real-estate brokerages,
contractors). It explains what Umbreonics offers, why their data stays private, that the service
goes live in January 2027, and how to get in touch: book a demo, ask for a quote, or apply to be one
of five pilot businesses.

**It works when:**

- an owner learns from the top of the homepage what Umbreonics does, that it is private, that it
  goes live in January 2027, and how to book a demo;
- every call to action opens an email to `contact@umbreonics.com` with a fitting subject;
- nothing on the site suggests the service is already running or already has customers;
- every claim traces to Blake's pitch deck or to Blake's own answers;
- every page passes the checks in section 7.

**Out of scope:** prices, a contact form or any backend, a booking link, analytics, cookies, a blog,
a customer login, a dark-mode switch, testimonials, and any link to Blake's personal site.

## 2. Pages and content

| Path | Purpose |
|---|---|
| `/` | Home: the whole pitch on one page (below). |
| `/services/` | Workspace, the Private Inference API and the Launch Package in more detail. |
| `/how-it-works/` | The data flow, the privacy promises, the hardware and the software. |
| `/about/` | The company and its founder, and where it stands. |
| `/contact/` | How to get in touch, and what to include. |
| `/privacy/` | What the site and the contact address do with visitors' data. |
| 404 | A short page in the site's style, linking home and to Contact. |

**Header.** The four-square mark and the wordmark "Umbreonics", linking home; links to Services, How
it works, About and Contact; a "Book a demo" button. **Footer.** "Umbreonics LLC · Florence, SC ·
contact@umbreonics.com · Privacy", and "© 2026 Umbreonics LLC".

**Calls to action.** All are `mailto:` links to `contact@umbreonics.com`:

| Label | Subject |
|---|---|
| Book a demo | `Demo request` |
| Get a quote (in the hero) | `Quote request` |
| Get a quote (on a service) | `Quote request: ` and the service's name, e.g. `Quote request: Launch Package` |
| Apply to be a pilot | `Pilot program` |

### Home

As in mockup direction B ("Paper"):

1. **Status chip:** "Going live January 2027 · Taking five pilot businesses".
2. **Hero:** "Private AI for your business, kept here in Florence." The lede says Umbreonics is
   building a private AI platform on its own GPUs in Florence, and that from January 2027 a team
   gets an assistant that answers from its own files, drafts emails and quotes, and handles routine
   work on a schedule, with no request sent to an outside AI provider and no customer data used to
   train anyone else's model. Buttons: "Book a demo" and "Get a quote".
3. **Facts row:** Hardware, 4 × RTX PRO 6000 Blackwell · GPU memory, 384 GB in total · Where it will
   run, Florence, South Carolina · Live from January 2027.
4. **The problem:** "82% of small businesses hit a barrier when they try to use AI more deeply. The
   top reason is data security." Source line: Bluevine, Small Business AI Trends Report 2026 (942
   owners surveyed).
5. **Services:** three cards (Workspace, Private Inference API, Launch Package), each with its type
   (subscription, usage-based, one-time), a one-line description, three or four inclusions, and
   "Get a quote". A line under the heading says all three go live in January 2027.
6. **How it works** (the one dark band): In (files, email and CRM records; staff questions and
   requests; routine tasks to automate) → the Umbreonics private AI stack (a search index over the
   business's documents; open-weight models, fine-tuned where useful; a workflow engine for repeat
   tasks) → Out, back to the team (answers that cite their sources; drafts of emails, quotes and
   procedures; tasks done on a schedule).
7. **Who it's for:** six tiles: the five kinds of firm above, each with one line of what it would do
   for them, and "Other small firms" for any Florence-area business with client data.
8. **The comparison:** public AI subscriptions, Umbreonics and do-it-yourself servers, compared on
   where data goes, setup, fit to the business, and how the cost grows. Umbreonics: dedicated GPUs in
   South Carolina; done for you, on site or remote; workflows and fine-tunes on the customer's data;
   one flat monthly price per business, not per seat. No amounts.
9. **Pilot invitation:** five pilot businesses in the Florence area for early 2027, starting with the
   Launch Package at a discounted rate (no amount), working with the person building the platform.
   Button: "Apply to be a pilot".
10. **Contact band:** a short invitation to describe the business, "Book a demo", and the address.

### Services

One section per offer, each ending in "Get a quote":

- **Umbreonics Workspace** (subscription): a private AI assistant for the whole team: chat, answers
  from company files that cite the file, and drafts of emails, quotes and procedures. One flat
  monthly price per business, not per seat.
- **Private Inference API** (usage-based): OpenAI-compatible endpoints for open-weight models,
  including versions fine-tuned on the customer's own data, for firms with a developer or a tool
  that needs one. Priced by use.
- **Launch Package** (one-time): fixed-scope setup: connect the business's documents, build its first
  three workflows, and train its staff, on site or remote. Pilot businesses get it at a discount.

### How it works

- The data flow from the homepage, at full size.
- Two promises: no request goes to an outside AI provider; customer data never trains models for
  anyone else.
- The hardware: four NVIDIA RTX PRO 6000 Blackwell GPUs, 384 GB of GPU memory in total, in Florence,
  South Carolina, arriving for the January 2027 launch. Not the full parts list.
- The software, in plain terms: open-weight models such as gpt-oss-120b; search over each customer's
  documents; fine-tuning on the customer's data where it helps; models that can be swapped for
  better ones without the customer changing tools. The serving software can be named (vLLM,
  TensorRT-LLM) but nothing may suggest a partnership with, or endorsement by, NVIDIA.

### About

Umbreonics LLC is a Florence, South Carolina company. Blake Bailey, its founder, designed the
platform, is building it himself, and will run it from Florence. A short timeline: company formed
October 2026; building now (the platform and the software); live January 2027 (GPUs arrive);
early 2027, five pilot businesses, then the public launch. No link to any personal site.

### Contact

`contact@umbreonics.com`, as a link. What to include in an email: the kind of business, roughly how
many people, and what they would like AI to help with. Based in Florence, SC; setup on site or
remote. No phone number, no street address.

### Privacy

One short page: the site sets no cookies, runs no analytics, and loads nothing from other companies
(its fonts are served from the site itself). Email sent to `contact@umbreonics.com` passes through
Cloudflare's email routing and is delivered to a Gmail inbox that only Umbreonics reads. If Blake
moves the inbox, this page changes with it.

## 3. Content rules

- Every factual claim traces to Blake's pitch deck or to Blake's answers. No invented statistics.
- The service is not live until January 2027. Any present-tense description of what the service does
  sits next to the launch date, or is worded as what customers will get.
- No prices, discount amounts or dollar figures anywhere. Pricing is by quote.
- No testimonials, client logos, "trusted by" lines, customer counts or case studies.
- No claim of a partnership with, certification by or endorsement from NVIDIA.
- Statistics appear only with their source.
- No phone number, no street address, no personal email address, no link to Blake's personal site.

The facts used on more than one page (the address, the location, the launch month, the pilot count,
the hardware, the statistic and its source) live in one data file, so changing the launch wording
after January 2027 is one edit.

## 4. Look and components

Mockup direction B, "Paper", built from the deck's brand:

- **Colors:** paper `#f3f1ec` (page), card `#fbfaf6`, sand `#e7e2d7` (callouts), ink `#0e131b` (the
  how-it-works band, the footer, primary buttons), panel `#182130` (cards on ink), teal `#3ccfbe`
  (accent on ink), dark teal `#1f6f62` (accent text on paper), heading text `#121821`, slate
  `#4a5260` (muted on paper), mist `#b8c3cf` (muted on ink).
- **Type:** Space Grotesk 700 for headings, Inter 400/500 for body, JetBrains Mono 700 for small
  uppercase labels. All three are open-licensed and served from the site itself as WOFF2.
- **The mark:** a 2×2 grid of rounded squares (top-left outlined teal, bottom-right filled teal),
  as inline SVG. It is also the favicon, and the base of one social preview image (1200 × 630).
- **Components:** the status chip, buttons (ink primary, outlined secondary), service cards, the
  data-flow diagram, firm tiles, the comparison table, the pilot callout, section labels.
- **Phones:** works from 320px wide with no horizontal scrolling and no JavaScript. The nav links wrap
  under the logo; the diagram stacks with downward arrows; the comparison becomes one card per
  option; the facts row becomes two columns, then one.
- **Accessibility:** WCAG AA contrast, visible keyboard focus, a skip link, real headings and
  landmarks, and no motion.

## 5. Hosting, domain and email

- **Repository:** `Blakells/umbreonics-site`, public, default branch `main`.
- **Hosting:** GitHub Pages, deployed by GitHub Actions, with the custom domain `umbreonics.com`.
  Because it is a project site in Blake's account, `blakells.dev/umbreonics-site/` also exists and
  redirects to `umbreonics.com`; Blake accepted this.
- **DNS (Cloudflare, all DNS only, never proxied):** the four GitHub Pages `A` records and four
  `AAAA` records for `umbreonics.com`, a `www` `CNAME` to `blakells.github.io`, and the
  `_github-pages-challenge-Blakells` `TXT` record that verifies the domain for Blake's GitHub account.
- **Email:** Cloudflare Email Routing forwards `contact@umbreonics.com` to Blake's inbox. Blake sets
  it up in his dashboard; Cloudflare adds its own MX, SPF and DKIM records.

## 6. Build

- Astro 7 (static output, trailing slashes), the same versions and tooling as blakells.dev:
  TypeScript, Vitest with Astro's container API, Playwright with axe, html-validate, linkinator and
  Lighthouse CI. The small local server and the content-check script are reused from that project.
- Site facts in one YAML data file, validated by a schema at build time.
- Fonts from npm packages of the three families, bundled into the build; no font CDN.
- On every push to `main`, one GitHub Actions workflow builds the site once, runs the checks in
  section 7 against that build, and only then publishes it with GitHub's Pages actions. A failed
  check leaves the live site as it was.

## 7. Quality checks

On every push and pull request:

- the type check and the build;
- unit tests of the data file, the components and the content rules;
- end-to-end tests of every page in headless Chromium: headings, navigation, every call to action's
  `mailto:` address and subject, no forms, the 404 page, and an axe scan with no violations;
- HTML validation of every built page and the internal link check;
- Lighthouse (three runs per page, best run asserted) on the home, Services and How it works pages:
  performance 95 or higher, accessibility 100;
- the content check over `src/`, `public/` and every built page. It fails the build on any of:
  a dollar sign followed by a digit; a `@gmail.com` address; a phone number or `tel:` link; a link
  to Blake's personal site; a placeholder ("TODO", "TBD", "lorem"); the words "testimonial" or
  "trusted by"; or wording that pairs NVIDIA with "partner", "certified" or "endorsed".

**Search and sharing:** a title and description per page, canonical URLs on `umbreonics.com`, the
social preview image, the favicon and a sitemap.

## 8. What Blake provides

| When | Item |
|---|---|
| Before launch | Add `umbreonics.com` as a verified domain in his GitHub account settings, and its `TXT` record in Cloudflare. |
| Before launch | Review the site on a local preview, especially the About copy and the pilot wording. |
| At launch | Add the `A`, `AAAA` and `www` records in Cloudflare, DNS only. |
| At launch | Set up Email Routing for `contact@umbreonics.com` and send a test email. |
| Optional | A photo of the build in progress, for the About page. |
| January 2027 | Word that the platform is live, so the launch wording changes. |

## 9. Launch

Each outward step happens only after Blake says yes to that step at the time:

1. Build and check locally; Blake reviews the site on a local preview.
2. Create `Blakells/umbreonics-site` as a public repository and push `main`.
3. Switch the repository's Pages source to GitHub Actions and let the first deploy run (adding a
   `main` deployment branch rule to the `github-pages` environment if GitHub asks for one).
4. Blake adds the DNS records (section 5).
5. Set `umbreonics.com` as the custom domain. Once GitHub issues the certificate, turn on "Enforce
   HTTPS". If the certificate stalls, remove and re-add the custom domain.
6. Blake sets up Email Routing and tests the address.
7. Read through the live site on a desktop and a phone, and check every call to action.

## 10. After launch

- When the platform goes live, change the launch wording in the data file.
- When the five pilot places are filled, replace the pilot invitation, with Blake's wording.
