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
