import { test, expect } from '@playwright/test';

/**
 * The header and the phone menu: the four pillars, a way to book, and no
 * "Home" (the wordmark is the way home). Both read lib/nav.ts, so these
 * prove what only a browser can: that the menu opens, covers the page, and
 * every row is big enough for a thumb.
 */
test('the desktop bar offers the four pillars under Services and one booking button', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en');
  const header = page.locator('header');
  const bar = header.getByRole('navigation', { name: 'Main' });
  await expect(bar.getByRole('link', { name: 'Home' })).toHaveCount(0);
  await expect(header.locator('[data-header-book]')).toHaveAttribute('href', '/en/contact');

  const menu = header.locator('[data-services-menu]');
  await expect(menu).toBeHidden();
  await bar.getByRole('link', { name: 'Services', exact: true }).hover();
  await expect(menu).toBeVisible();
  for (const [name, id] of [['AI Solutions', 'ai'], ['Automation', 'automation'], ['IT Services', 'it'], ['Cybersecurity', 'security']] as const) {
    await expect(menu.getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute('href', `/en/services#${id}`);
  }
  await expect(menu.getByRole('link', { name: 'Websites & apps' })).toHaveAttribute('href', '/en/services#build');

  // A keyboard reaches the menu too: focus on Services opens it.
  await page.mouse.move(0, 600);
  await expect(menu).toBeHidden();
  await bar.getByRole('link', { name: 'Services', exact: true }).focus();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(menu.getByRole('link', { name: /^AI Solutions/ })).toBeFocused();
});

test('the bar fits without wrapping at the width it starts at, in Spanish too', async ({ page }) => {
  for (const [locale, width] of [['en', 1024], ['es', 1024], ['es', 1280]] as const) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto(`/${locale}`);
    const m = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      header: Math.round(document.querySelector('header')!.getBoundingClientRect().height),
    }));
    expect(m.overflow, `${locale} ${width} overflow`).toBeLessThanOrEqual(0);
    expect(m.header, `${locale} ${width} header height`).toBeLessThan(90);
  }
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('the menu fills the screen, leads with booking, and groups the four pillars', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('button', { name: 'Open menu' }).click();
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();
    // It used to be a short panel with the page showing beneath it.
    const box = await menu.boundingBox();
    // To the bottom of the screen, give or take the header's hairline.
    expect(Math.round(box!.y + box!.height)).toBeGreaterThanOrEqual(843);
    expect(Math.round(box!.y + box!.height)).toBeLessThanOrEqual(844);
    expect(box!.width).toBe(390);

    await expect(menu.getByRole('link', { name: 'Book a free assessment' })).toHaveAttribute('href', '/en/contact');
    await expect(menu.getByRole('link', { name: 'Home' })).toHaveCount(0);
    for (const name of ['AI Solutions', 'Automation', 'IT Services', 'Cybersecurity', 'Websites & apps', 'All services', 'Our Work', 'Industries', 'Platform', 'About', 'Insights', 'Contact']) {
      await expect(menu.getByRole('link', { name, exact: true })).toBeVisible();
    }
    // Every row is a thumb tall.
    const short = await menu.locator('a').evaluateAll((links) => links.filter((l) => l.getBoundingClientRect().height < 44).map((l) => l.textContent));
    expect(short).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);

    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.locator('#mobile-menu').getByRole('link', { name: 'Cybersecurity', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/services#security$/);
    await expect(page.locator('#mobile-menu')).toHaveCount(0);
  });

  test('the header controls are thumb-sized and the bar does not overflow', async ({ page }) => {
    await page.goto('/en');
    const small = await page.locator('header a, header button').evaluateAll((els) => els
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44; })
      .map((e) => e.textContent || e.getAttribute('aria-label')));
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test('the work gallery is one row that swipes, not six screens of cards', async ({ page }) => {
    await page.goto('/en');
    const gallery = page.locator('[data-work-examples]');
    await gallery.scrollIntoViewIfNeeded();
    const m = await gallery.evaluate((el) => ({ scrolls: el.scrollWidth > el.clientWidth, height: el.getBoundingClientRect().height }));
    expect(m.scrolls).toBe(true);
    expect(m.height).toBeLessThan(700);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
