import { expect, test } from '@playwright/test';

test('the About page names the founder and the timeline, and links nowhere personal', async ({ page }) => {
  await page.goto('/about/');
  const main = page.locator('main');
  await expect(page.getByRole('heading', { level: 2, name: 'Blake Bailey' })).toBeVisible();
  await expect(main.locator('.timeline li')).toHaveCount(4);
  const external = await main.locator('a[href^="http"]').count();
  expect(external).toBe(0);
});
