import { expect, test } from '@playwright/test';

test('the Contact page gives the address and the three requests', async ({ page }) => {
  await page.goto('/contact/');
  const main = page.locator('main');
  await expect(main.getByRole('link', { name: 'contact@umbreonics.com' })).toHaveAttribute('href', 'mailto:contact@umbreonics.com');
  await expect(main.getByRole('link', { name: 'Book a demo' })).toHaveAttribute('href', /subject=Demo%20request$/);
  await expect(main.getByRole('link', { name: 'Get a quote' })).toHaveAttribute('href', /subject=Quote%20request$/);
  await expect(main.getByRole('link', { name: 'Apply to be a pilot' })).toHaveAttribute('href', /subject=Pilot%20program$/);
});

test('the Contact address fits on one line on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/contact/');
  const rects = await page.locator('.contact__address a').evaluate((el) => el.getClientRects().length);
  expect(rects).toBe(1);
});
