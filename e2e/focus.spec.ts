import { test, expect } from '@playwright/test';

/**
 * The home page leads with the five things BIS does. These pin the promises
 * that make that honest rather than the layout: each area can be opened from
 * the hero, the examples say what they are, and a concept is never presented
 * as delivered work.
 */

test('the hero names the four pillars in one line, and each has its own row below', async ({ page }) => {
  await page.goto('/en');
  // One sentence, not a list of links: the tabs beside it are the four pillars.
  await expect(page.locator('#hero .hm-lede')).toHaveText(
    'AI, automation, IT and cybersecurity, from one bilingual team in the Valley.');
  await expect(page.locator('.hm-rows > article h3')).toHaveText(
    ['AI Solutions', 'Automation', 'IT Services', 'Cybersecurity']);
  for (const id of ['ai', 'automation', 'it', 'security']) {
    await expect(page.locator(`article#focus-${id}`)).toHaveCount(1);
    // Each row leads to its own section of the services page.
    await expect(page.locator(`article#focus-${id} a.hm-more`)).toHaveAttribute('href', `/en/services#${id}`);
  }
  // Websites and apps are said under the four, not among them.
  await expect(page.locator('.hm-also')).toContainText('We also build websites and apps');
  await expect(page.locator('.hm-also a')).toHaveAttribute('href', '#work');
});

test('the hero panel opens on the live call and switches to a still example per pillar', async ({ page }) => {
  await page.goto('/en');
  const tabs = page.getByRole('tablist', { name: 'See an example of each' });
  await expect(tabs.getByRole('tab')).toHaveText(['AI', 'Automation', 'IT', 'Security']);
  await expect(tabs.getByRole('tab', { name: 'AI' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#hero [data-live-call]')).toBeVisible();

  await tabs.getByRole('tab', { name: 'Security' }).click();
  const panel = page.locator('#focus-tabpanel');
  await expect(page.locator('#hero [data-live-call]')).toHaveCount(0);
  await expect(panel).toContainText('Security review');
  // A still panel is an example, and says so twice.
  await expect(panel).toContainText('Example');
  await expect(panel).toContainText('not a client’s words');
  await expect(panel.getByRole('link', { name: 'What’s included' })).toHaveAttribute('href', '/en/services#security');

  // Arrow keys move between tabs, as a tablist should.
  await tabs.getByRole('tab', { name: 'Security' }).press('ArrowLeft');
  await expect(tabs.getByRole('tab', { name: 'IT', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toContainText('IT review');
  await tabs.getByRole('tab', { name: 'Automation' }).click();
  await expect(panel).toContainText('Type it once. The rest fills itself in.');
});

test('a visitor can start with what hurts: each problem names its pillar and a free first step', async ({ page }) => {
  await page.goto('/en');
  const picker = page.locator('[data-problem-picker]');
  const list = picker.getByRole('tablist', { name: 'Problems we hear' });
  await expect(list.getByRole('tab')).toHaveCount(6);
  // The first is open without a click, so the section is never an empty card.
  await expect(picker.locator('[data-problem="phones"]')).toBeVisible();
  await expect(picker.locator('[data-problem="phones"]')).toContainText('AI Solutions');

  await list.getByRole('tab', { name: /insurance form asks about MFA/ }).click();
  const card = picker.locator('[data-problem="insurance"]');
  await expect(card).toBeVisible();
  await expect(picker.locator('[data-problem="phones"]')).toBeHidden();
  await expect(card).toContainText('Cybersecurity');
  await expect(card.getByRole('link', { name: 'See the readiness program' })).toHaveAttribute('href', '/en/services/cyber-insurance-readiness');
  await expect(card.getByRole('link', { name: 'What’s included' })).toHaveAttribute('href', '/en/services#security');

  // The list is vertical, so Down moves along it; the choice follows focus.
  await list.getByRole('tab', { name: /insurance form asks about MFA/ }).press('ArrowDown');
  await expect(list.getByRole('tab', { name: /know if we’re exposed/ })).toHaveAttribute('aria-selected', 'true');
  await expect(picker.locator('[data-problem="exposed"]').getByRole('link', { name: 'Run the free security check' }))
    .toHaveAttribute('href', '/en/tools/security-check');
});

test('the automation showcase tells one job twice, and the three jobs are the three we sell', async ({ page }) => {
  await page.goto('/en');
  const flow = page.locator('[data-flow-showcase]');
  const pick = flow.getByRole('group', { name: 'Pick a job' });
  await expect(pick.getByRole('button')).toHaveText(['A new lead', 'A paper form', 'An approval']);
  const lead = flow.locator('[data-flow="lead"]');
  await expect(lead.locator('[data-side="before"] li')).toHaveCount(4);
  await expect(lead.locator('[data-side="after"] li')).toHaveCount(4);
  await expect(lead.locator('[data-side="after"]')).toContainText('The form writes the customer record itself.');

  await pick.getByRole('button', { name: 'An approval' }).click();
  await expect(lead).toBeHidden();
  await expect(flow.locator('[data-flow="approval"] [data-side="after"]')).toContainText('Teams');
  // Examples, and said to be.
  await expect(page.locator('#automation')).toContainText('Not a client’s numbers');
});

test('the free tools have a row of their own, each a link that resolves', async ({ page }) => {
  await page.goto('/en');
  const tools = page.locator('[data-free-tools] a');
  await expect(tools).toHaveCount(4);
  const hrefs = await tools.evaluateAll((links) => links.map((l) => l.getAttribute('href')!));
  expect(hrefs).toEqual(['/en/tools/security-check', '/en/tools/first-hour-back', '/en/resources/ai-readiness-checklist', '/en/resources/cybersecurity-guide']);
  for (const href of hrefs) expect((await page.request.get(href)).status(), href).toBe(200);
});

test('every example says whether it is live, a client, a demo or a concept, and the filter narrows them', async ({ page }) => {
  await page.goto('/en');
  const cards = page.locator('[data-work-examples] > li');
  // The two features and two rows at first, covering all four pillars, then the rest on request.
  await expect(cards).toHaveCount(8);
  await expect(page.locator('[data-example="sofia"]')).toBeVisible();
  await expect(page.locator('[data-example="conceptSecurity"]')).toBeVisible();
  await page.locator('[data-show-all]').click();
  await expect(cards).toHaveCount(12);
  await expect(page.locator('[data-show-all]')).toHaveCount(0);
  for (const card of await cards.all()) {
    await expect(card.locator('.hm-stat')).toHaveText(/^(Live|Client|Demo|Concept)$/);
    for (const img of await card.locator('img').all()) expect((await img.getAttribute('alt'))?.length ?? 0).toBeGreaterThan(20);
  }
  // A concept is drawn, not delivered: its card says so and leads to a conversation.
  const concept = page.locator('[data-example="conceptIt"]');
  await expect(concept).toHaveAttribute('data-status', 'concept');
  await expect(concept.getByRole('link')).toHaveAttribute('href', '/en/contact');
  // How a concept's picture was made is said under the cards.
  await expect(page.locator('[data-concept-note]')).toContainText('made with AI');
  // A demo is a full site for a business that does not exist, and its card says so.
  const demo = page.locator('[data-example="valdarno"]');
  await expect(demo).toHaveAttribute('data-status', 'demo');
  await expect(demo).toContainText('fictional');
  await expect(demo.getByRole('link')).toHaveAttribute('href', 'https://valdarno-concept.vercel.app');
  // The two features come first, each as wide as the gallery, with two more screens.
  const civic = page.locator('[data-example="civic"]');
  await expect(cards.nth(0)).toHaveAttribute('data-example', 'civic');
  await expect(cards.nth(1)).toHaveAttribute('data-example', 'platform');
  const row = await page.locator('[data-work-examples]').boundingBox();
  for (const feature of [civic, page.locator('[data-example="platform"]')]) {
    await expect(feature.locator('.hm-ex-shots img')).toHaveCount(2);
    expect(Math.abs((await feature.boundingBox())!.width - row!.width)).toBeLessThan(2);
  }
  await expect(demo.locator('.hm-ex-shots')).toHaveCount(0);
  await expect(civic.locator('.hm-stat')).toHaveText('Client');
  await expect(civic.getByRole('link')).toHaveAttribute('href', 'https://civicmonitorgroup.com/en');
  // A client's site is named as one, and opens in a new tab.
  await expect(page.locator('[data-example="rlc"] .hm-stat')).toHaveText('Client');
  const live = page.locator('[data-example="rlc"]').getByRole('link');
  await expect(live).toHaveAttribute('href', 'https://rlclumber.com');
  await expect(live).toHaveAttribute('target', '_blank');

  // The filters are the four pillars plus websites and apps.
  const filter = page.getByRole('group', { name: 'Show work by area' });
  await expect(filter.getByRole('button')).toHaveText(['All', 'AI Solutions', 'Automation', 'IT Services', 'Cybersecurity', 'Websites & apps']);
  await filter.getByRole('button', { name: 'Cybersecurity' }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Staff phishing drill');
  await filter.getByRole('button', { name: 'Automation' }).click();
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText('BIS Platform');
  await filter.getByRole('button', { name: 'Websites & apps' }).click();
  await expect(cards).toHaveCount(7);
});

test('the Spanish page carries the same four pillars, in usted', async ({ page }) => {
  await page.goto('/es');
  await expect(page.locator('.hm-rows > article h3')).toHaveText(
    ['Soluciones de IA', 'Automatización', 'Servicios de TI', 'Ciberseguridad']);
  await page.getByRole('tab', { name: 'TI', exact: true }).click();
  await expect(page.locator('#focus-tabpanel')).toContainText('Pasan a su nombre');
  await expect(page.locator('[data-work-examples] > li')).toHaveCount(8);
  await expect(page.locator('[data-problem-picker]').getByRole('tab')).toHaveCount(6);
  await expect(page.locator('#start')).toContainText('Empiece por lo que le duele.');
});
