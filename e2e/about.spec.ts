import { test, expect } from '@playwright/test';

test('about shows founder and methodology in EN', async ({ page }) => {
  await page.goto('/en/about');
  await expect(page.getByRole('heading', { name: 'Dan Lopez' })).toBeVisible();
  // The same four steps, under the same names, as How We Work and Services.
  await expect(page.getByRole('heading', { name: 'Free assessment' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Handoff' })).toBeVisible();
});
