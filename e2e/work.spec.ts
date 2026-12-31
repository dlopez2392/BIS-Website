import { test, expect } from '@playwright/test';

const TEL = 'tel:+19565061545';

test('work page renders the Sofía case study (EN)', async ({ page }) => {
  await page.goto('/en/work');
  await expect(page.getByRole('heading', { level: 1, name: /Our Work/i })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: /Sof[ií]a, our AI receptionist/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /What she does/i })).toBeVisible();
  await expect(page.getByText(/transcript, a summary, and a lead/i)).toBeVisible();
});

test('work page renders localized copy (ES)', async ({ page }) => {
  await page.goto('/es/work');
  await expect(page.getByRole('heading', { level: 1, name: /Nuestro Trabajo/i })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: /Sof[ií]a, nuestra recepcionista de IA/i })).toBeVisible();
  await expect(page.getByText(/Pru[eé]belo usted mismo/i)).toBeVisible();
});

test('the try-it CTA dials the real published number in both locales', async ({ page }) => {
  for (const locale of ['en', 'es']) {
    await page.goto(`/${locale}/work`);
    // The front desk's own link; the booking band at the end has another.
    const cta = page.locator('main').locator(`a[href="${TEL}"]`).first();
    await expect(cta).toBeVisible();
    await expect(cta).toContainText('(956) 506-1545');
  }
});

test('the page discloses that calls are transcribed and links to the privacy policy', async ({ page }) => {
  await page.goto('/en/work');
  await expect(page.getByText(/Calls are transcribed and summarized/i)).toBeVisible();
  await expect(page.locator('main').getByRole('link', { name: /How we handle your information/i })).toHaveAttribute(
    'href',
    '/en/privacy'
  );
});

test('footer links to the work page', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('footer').getByRole('link', { name: /Our Work/i })).toHaveAttribute('href', '/en/work');
});

test('the Resaca Air case says it is a demo and leads into the platform tour', async ({ page }) => {
  await page.goto('/en/work');
  const resaca = page.locator('article#resaca');
  await expect(resaca).toContainText('a demo account, not a client');
  await expect(resaca.locator('[data-themed-shot]')).toHaveCount(3);
  for (const img of await resaca.locator('[data-themed-shot] img:visible').all()) {
    expect((await img.getAttribute('alt'))?.length ?? 0).toBeGreaterThan(20);
  }
  await expect(resaca.getByRole('link', { name: /Take the platform tour/ })).toHaveAttribute('href', '/en/platform');

  await page.goto('/es/work');
  await expect(page.locator('article#resaca')).toContainText('no un cliente');
  await expect(page.locator('article#resaca').getByRole('link', { name: /recorrido/ })).toHaveAttribute('href', '/es/platform');
});

/**
 * The page is filed by the four pillars (2026-12). It used to be three long
 * cases, every one of them the receptionist's story, so a visitor who came
 * for IT or cybersecurity found nothing under either.
 */
const AREAS = ['ai', 'automation', 'it', 'security', 'build'];

test('the work is filed under the four pillars, then websites and apps, in the site\'s own order', async ({ page }) => {
  await page.goto('/en/work');
  const sections = page.locator('[data-work-area]');
  await expect(sections).toHaveCount(AREAS.length);
  expect(await sections.evaluateAll((els) => els.map((el) => el.getAttribute('data-work-area')))).toEqual(AREAS);

  // The row of jump links names the same five and lands on each.
  const jump = page.getByRole('navigation', { name: 'Jump to an area' });
  await expect(jump.getByRole('link')).toHaveText(['AI Solutions', 'Automation', 'IT Services', 'Cybersecurity', 'Websites & apps']);
  await jump.getByRole('link', { name: 'Cybersecurity' }).click();
  await expect(page).toHaveURL(/#security$/);
  await expect(page.locator('#security h2')).toBeInViewport();
});

test('every section shows something and links to its service', async ({ page }) => {
  await page.goto('/en/work');
  for (const area of AREAS) {
    const section = page.locator(`[data-work-area="${area}"]`);
    const shown = await section.locator('article, [data-example]').count();
    expect(shown, `${area} shows a case or a card`).toBeGreaterThan(0);
    const service = section.locator('[data-work-links] a').first();
    await expect(service).toHaveAttribute('href', area === 'build' ? '/en/services#build' : `/en/services#${area}`);
  }
  // IT and cybersecurity have no client network to publish: each shows its
  // concept, says so, and points at what a visitor can really open.
  await expect(page.locator('#it [data-example="conceptIt"] .hm-stat')).toHaveText('Concept');
  await expect(page.locator('#security [data-example="conceptSecurity"] .hm-stat')).toHaveText('Concept');
  await expect(page.locator('#security').getByRole('link', { name: 'Run the free security check' })).toHaveAttribute('href', '/en/tools/security-check');
  await expect(page.locator('#it').getByRole('link', { name: 'The tools we work with' })).toHaveAttribute('href', '/en/capabilities');
});

test('the legend counts what the page shows, and every item carries one of its four words', async ({ page }) => {
  await page.goto('/en/work');
  const legend = page.locator('[data-work-legend]');
  await expect(legend.locator('.hm-stat')).toHaveText(['Live', 'Client', 'Demo', 'Concept']);

  // Counted from the page, not typed: the legend's numbers are the cases and
  // cards a reader can find below it.
  for (const status of ['live', 'client', 'demo', 'concept']) {
    const onPage = await page.locator(`[data-work-area] article[data-status="${status}"], [data-work-area] [data-example][data-status="${status}"]`).count();
    await expect(legend.locator(`[data-status="${status}"] [data-status-count]`)).toHaveText(`${onPage} on this page`);
    expect(onPage, status).toBeGreaterThan(0);
  }
  // No item without a status word.
  const items = page.locator('[data-work-area] article, [data-work-area] [data-example]');
  for (const item of await items.all()) await expect(item.locator('.hm-stat').first()).not.toBeEmpty();
});

test('a case is not also a card pointing at itself, and client sites open the real site', async ({ page }) => {
  await page.goto('/en/work');
  for (const id of ['sofia', 'platform', 'prism']) await expect(page.locator(`[data-example="${id}"]`)).toHaveCount(0);
  const client = page.locator('#build [data-example="rlc"]');
  await expect(client.locator('.hm-stat')).toHaveText('Client');
  await expect(client.getByRole('link')).toHaveAttribute('href', 'https://rlclumber.com');
  // Civic Monitor Group opens the websites, then the demos; RLC closes them.
  // Here Valdarno is a feature too: the platform has its own case above.
  await expect(page.locator('#build [data-feature]')).toHaveCount(2);
  expect(await page.locator('#build [data-example]').evaluateAll((els) => els.map((el) => el.getAttribute('data-example'))))
    .toEqual(['civic', 'valdarno', 'vela', 'sunroom', 'conceptApp', 'rlc']);
});

test('how a case is built is one line until asked for', async ({ page }) => {
  await page.goto('/en/work');
  const built = page.locator('article#sofia [data-work-built]');
  await expect(built.getByText('OpenAI Realtime')).toBeHidden();
  await built.locator('summary').click();
  await expect(built.getByText('OpenAI Realtime')).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('a section with one card stacks it, five cards swipe in one row, and the page is never wider than the screen', async ({ page }) => {
    await page.goto('/es/work');
    // One card: full width, inside the screen.
    const one = await page.locator('#it [data-example]').first().boundingBox();
    expect(one!.x).toBeGreaterThanOrEqual(0);
    expect(one!.x + one!.width).toBeLessThanOrEqual(390);

    // Websites and apps has more cards than fit: one row, scrolled sideways.
    const row = page.locator('#build [data-work-examples]');
    const { scroll, client, tops } = await row.evaluate((el) => ({
      scroll: el.scrollWidth, client: el.clientWidth,
      tops: [...el.children].map((li) => Math.round(li.getBoundingClientRect().top)),
    }));
    expect(scroll).toBeGreaterThan(client);
    expect(new Set(tops).size, 'the cards share one row').toBe(1);

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});
