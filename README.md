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
