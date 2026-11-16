import { expect, test } from '@playwright/test';

test('the How it works page gives the hardware and when it arrives', async ({ page }) => {
  await page.goto('/how-it-works/');
  const main = page.locator('main');
  await expect(main).toContainText('4 × NVIDIA RTX PRO 6000 Blackwell');
  await expect(main).toContainText('384 GB in total');
  await expect(main).toContainText('Arriving for the January 2027 launch');
  await expect(main).toContainText('No outside AI provider sees it.');
});
