import { test, expect } from '@playwright/test';

test('services lists the four pillars in ES, then websites and apps', async ({ page }) => {
  await page.goto('/es/services');
  for (const name of ['Soluciones de IA', 'Automatización', 'Servicios de TI', 'Ciberseguridad', 'Sitios web y aplicaciones']) {
    await expect(page.locator('section[data-service]').getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
  }
});

test('services index is the four pillars, each jumping to its section', async ({ page }) => {
  await page.goto('/services');
  const index = page.getByRole('navigation', { name: 'Four ways we help' });
  await expect(index.locator('a')).toHaveCount(4);
  for (const anchor of ['ai', 'automation', 'it', 'security']) {
    await expect(index.locator(`a[href="#${anchor}"]`)).toHaveCount(1);
    await expect(page.locator(`section#${anchor}[data-service]`)).toHaveCount(1);
  }
  // Sold and shown, but after the four and not in their index.
  for (const anchor of ['build', 'platform']) await expect(page.locator(`section#${anchor}[data-service]`)).toHaveCount(1);
  await index.locator('a[href="#security"]').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Cybersecurity', exact: true })).toBeInViewport();
  // The cyber-insurance program is announced under cybersecurity.
  await expect(page.locator('section#security a[href="/en/services/cyber-insurance-readiness"]')).toHaveCount(1);
});

test('services FAQ is marked up for search', async ({ page }) => {
  await page.goto('/services');
  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  const faq = schemas.map((s) => JSON.parse(s)).find((s) => s['@type'] === 'FAQPage');
  expect(faq?.mainEntity.length).toBe(await page.locator('section[aria-labelledby="faq-h"] details').count());
});
