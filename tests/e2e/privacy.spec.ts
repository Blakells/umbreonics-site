import { expect, test } from '@playwright/test';

test('the Privacy page says what happens to visitors and to email', async ({ page }) => {
  await page.goto('/privacy/');
  const main = page.locator('main');
  await expect(main).toContainText('sets no cookies, runs no analytics and loads nothing from other companies');
  await expect(main).toContainText('GitHub Pages');
  await expect(main).toContainText("Cloudflare's email routing");
});
