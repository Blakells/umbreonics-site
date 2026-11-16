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
