import { test, expect } from '@playwright/test';

test('capabilities is reachable from the footer and lists tech', async ({ page }) => {
  // The home-page logo wall and its "full technology stack" link were removed
  // (#43); the footer is where a visitor finds this page now.
  await page.goto('/en');
  await page.getByRole('contentinfo').getByRole('link', { name: /^Capabilities$/i }).click();
  await expect(page).toHaveURL(/\/en\/capabilities/);
  await expect(page.getByRole('heading', { level: 1, name: /Capabilities/i })).toBeVisible();
  // The names are in the page whether or not a group is open.
  await expect(page.getByText('Litify', { exact: true })).toHaveCount(1);
});

test('a visitor can search the list, or open one of three families', async ({ page }) => {
  await page.goto('/en/capabilities');
  const explorer = page.locator('[data-capability-explorer]');
  // Three families, each leading back to what BIS does with its tools.
  await expect(explorer.locator('[data-capability-family]')).toHaveCount(3);
  await expect(explorer.locator('[data-capability-family="security"]').getByRole('link', { name: /What we do with these/ }))
    .toHaveAttribute('href', '/en/services#security');
  // Groups are closed until asked for, so the page is not one long wall.
  const networking = explorer.locator('details#networking');
  await expect(networking.getByText('Fortinet (FortiGate)')).toBeHidden();
  await networking.locator('summary').click();
  await expect(networking.getByText('Fortinet (FortiGate)')).toBeVisible();

  const search = page.getByLabel('Find a tool or platform');
  await search.fill('fortinet');
  const results = explorer.locator('[data-capability-results]');
  await expect(results.getByText('Fortinet (FortiGate)')).toBeVisible();
  await expect(explorer.locator('[data-capability-count]')).toHaveText(/^1 of \d+ tools$/);
  await expect(explorer.locator('[data-capability-family]').first()).toBeHidden();

  // A name that is not here says so, and offers a way to ask.
  await search.fill('zzzz');
  await expect(results).toContainText('Nothing by that name here');
  await expect(results.getByRole('link', { name: /Ask us about it/ })).toHaveAttribute('href', '/en/contact');
  await results.getByRole('button', { name: 'Clear the search' }).click();
  await expect(explorer.locator('[data-capability-family]').first()).toBeVisible();
});

test('spanish capabilities renders the localized title', async ({ page }) => {
  await page.goto('/es/capabilities');
  await expect(page.getByRole('heading', { level: 1, name: /Capacidades/i })).toBeVisible();
});
