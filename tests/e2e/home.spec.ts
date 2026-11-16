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
