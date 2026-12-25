import { test, expect, type Page } from '@playwright/test';

/**
 * The scenes and the pillar glyphs play for everyone, whatever the device
 * asks for, and one button on every page that has any of them stops them all
 * (`accessibility.practice3` says so). These hold the pages to both halves.
 */
const PAGES = [
  '/en', '/en/services', '/en/industries', '/en/industries/legal', '/en/contact', '/en/how-we-work', '/en/faq',
  '/en/tools/first-hour-back', '/en/tools/security-check', '/en/insights', '/en/about', '/en/capabilities', '/en/platform', '/en/work',
];

/** How many loops inside scenes and glyphs are running right now. */
const running = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => {
  const el = (a.effect as KeyframeEffect | null)?.target;
  return a.playState === 'running' && el?.closest('.scene, .glyph');
}).length);

for (const path of PAGES) {
  test(`whatever moves on ${path} can be paused there`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const moving = await page.locator('.scene, .glyph, canvas.hm-river').count();
    const button = page.getByRole('button', { name: 'Pause animations' });
    await expect(button).toHaveCount(moving > 0 ? 1 : 0);
    if (moving === 0) return;
    const art = page.locator('.scene, .glyph').first();
    await art.scrollIntoViewIfNeeded();
    await expect.poll(() => running(page)).toBeGreaterThan(0);
    await button.click();
    await art.scrollIntoViewIfNeeded();
    await expect.poll(() => running(page)).toBe(0);
  });
}

test('a pause holds on the next page, and playing again starts everything', async ({ page }) => {
  await page.goto('/es/services');
  await page.getByRole('button', { name: 'Pausar animaciones' }).click();
  await page.goto('/es/contact');
  const play = page.getByRole('button', { name: 'Reproducir animaciones' });
  await expect(play).toBeVisible();
  expect(await running(page)).toBe(0);
  await play.click();
  await expect.poll(() => running(page)).toBeGreaterThan(0);
});

test('every pillar on /services opens on a scene of its own, first thing on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/services');
  const kinds = new Set<string | null>();
  for (const id of ['ai', 'automation', 'it', 'security']) {
    const section = page.locator(`section#${id}`);
    const scene = section.locator('.scene');
    kinds.add(await scene.getAttribute('data-scene'));
    const [art, heading] = [await scene.boundingBox(), await section.getByRole('heading', { level: 2 }).boundingBox()];
    expect(art!.y, id).toBeLessThan(heading!.y);
  }
  expect(kinds.size).toBe(4);
});
