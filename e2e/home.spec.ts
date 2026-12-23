import { test, expect, type Page } from '@playwright/test';

/**
 * The home page: the headline and its twin, the live call, the annotated
 * product capture, and the close. The unit suite covers the call's data and
 * its finished render; these prove what only a browser can.
 */
test('home renders its headline in EN and ES, each with the other language\'s twin linking across', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1, name: 'The technology your business runs on.' })).toBeVisible();
  const twin = page.locator('#hero a[data-twin]');
  await expect(twin).toHaveText('La tecnología que mueve su negocio.');
  await expect(twin).toHaveAttribute('lang', 'es');
  await twin.click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.getByRole('heading', { level: 1, name: 'La tecnología que mueve su negocio.' })).toBeVisible();
  await expect(page.locator('#hero a[data-twin]')).toHaveText('The technology your business runs on.');
});

test('the hero offers one booking button and a way to Sofía, and says who answers the phone', async ({ page }) => {
  await page.goto('/en');
  const hero = page.locator('#hero');
  await expect(hero.getByRole('link', { name: 'Book a free assessment' })).toHaveAttribute('href', '/en/contact');
  await expect(hero.getByRole('link', { name: 'Talk to Sofía' })).toHaveAttribute('href', '#talk-to-sofia');
  await expect(hero).toContainText('Sofía is answering (956) 506-1545 right now');
});

test('the dark ground is the default, and a visitor\'s light choice sticks', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  const toggle = page.getByRole('button', { name: 'Toggle theme' }).first();
  await expect(toggle.locator('svg.lucide-sun')).toBeVisible(); // hydrated
  await toggle.click();
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
});

test.describe('the live call', () => {
  test('under reduced motion it is simply finished: record filled, Monday moved', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en');
    const call = page.locator('[data-live-call]');
    await expect(call).toContainText('Ended');
    await expect(call).toContainText('Booked · Thu 10–12');
    await expect(call).toContainText('4 more than the week before');
    await expect(call.locator('.hm-msg')).toHaveCount(2);
  });

  test('it plays when on screen, and EN replays the same call in English', async ({ page }) => {
    await page.goto('/en');
    const call = page.locator('[data-live-call]');
    await expect(call).toContainText('Live');
    await call.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(call.getByRole('button', { name: 'EN', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(call.locator('ol')).toHaveAttribute('lang', 'en');
    await expect(call).toContainText('Shall I hold it for you?', { timeout: 10_000 });
    await expect(call).toContainText('Ended', { timeout: 20_000 });
  });
});

test('the close lists the three newest insights, each resolving', async ({ page }) => {
  await page.goto('/en');
  // The list is the three NEWEST posts, so naming one pins the test to
  // publishing order. Assert the behaviour instead.
  const reads = page.locator('#close a[href^="/en/insights/"]');
  await expect(reads).toHaveCount(3);
  for (const href of await reads.evaluateAll((links) => links.map((l) => l.getAttribute('href')!))) {
    const res = await page.request.get(href, { maxRedirects: 0 });
    expect(res.status(), `${href} status`).toBe(200);
  }
});


test.describe('the river behind the page', () => {
  /** Two looks at the canvas, far enough apart for several frames. */
  const changes = async (page: Page) => {
    const look = () => page.locator('canvas.hm-river').evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    const before = await look();
    await page.waitForTimeout(500);
    return (await look()) !== before;
  };

  test('it moves, and the visitor can pause it for good', async ({ page }) => {
    await page.goto('/en');
    await expect.poll(() => changes(page), { timeout: 10_000 }).toBe(true);
    await page.getByRole('button', { name: 'Pause background' }).click();
    expect(await changes(page)).toBe(false);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Play background' })).toBeVisible();
    expect(await changes(page)).toBe(false);
  });

  test('under reduced motion it is drawn still, until the visitor presses play', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/es');
    const play = page.getByRole('button', { name: 'Animar el fondo' });
    await expect(play).toBeVisible();
    // Drawn, not blank: some pixel of the still frame has ink.
    expect(await page.locator('canvas.hm-river').evaluate((c) => {
      const cv = c as HTMLCanvasElement;
      return cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data.some((v) => v > 0);
    })).toBe(true);
    expect(await changes(page)).toBe(false);
    await play.click();
    expect(await changes(page)).toBe(true);
  });
});
