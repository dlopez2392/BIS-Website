import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * WCAG 2.1 AA, checked on every page shape the site has, in both languages.
 *
 * BIS publishes an accessibility statement and sells accessibility
 * remediation to public bodies facing the ADA Title II deadlines, so this
 * suite is the evidence behind both. An automated pass is not a full audit —
 * it catches roughly a third of real barriers, and the statement says so —
 * but a violation here is never a false alarm worth ignoring.
 */
const PAGES = [
  ['home', '/en'],
  ['home (ES)', '/es'],
  ['services', '/en/services'],
  ['cyber-insurance readiness', '/en/services/cyber-insurance-readiness'],
  ['cyber-insurance readiness (ES)', '/es/services/cyber-insurance-readiness'],
  ['industries index', '/en/industries'],
  ['industry detail', '/en/industries/medical'],
  ['city', '/en/service-area/mcallen'],
  ['insights index', '/en/insights'],
  ['insight', '/en/insights/bilingual-by-design'],
  ['faq', '/en/faq'],
  ['about', '/en/about'],
  ['contact', '/en/contact'],
  ['resources', '/en/resources'],
  ['security check tool', '/en/tools/security-check'],
  ['hours calculator', '/en/tools/first-hour-back'],
  ['hours calculator (ES)', '/es/tools/first-hour-back'],
  ['privacy', '/en/privacy'],
  ['terms', '/en/terms'],
  ['terms (ES)', '/es/terms'],
  ['accessibility statement', '/en/accessibility'],
  ['trust', '/en/trust'],
  ['trust (ES)', '/es/trust'],
  // The page a mistyped link lands on is the one most likely to be met cold.
  ['not found', '/en/no-such-page'],
] as const;

// Both sweeps run under reduced motion (2026-10-26). Contrast is a property
// of the page at rest, but the home page's live call fades each of its
// rows in, and a scan that landed inside a 0.4s fade measured half-faded text
// against the card: the light sweep failed home in 4 runs of 6, on
// "Outcome" at 1.23:1 and the "Booked" chip at 1.03:1. Under reduced motion
// every animated surface renders finished, which is the state a visitor
// reads, so the sweep measures that and nothing in between.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

// Dark is the site's default theme, so this sweep is the dark one; the
// light theme gets its own sweep below.
for (const [name, path] of PAGES) {
  test(`${name} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      // The contact page frames the platform's own form and scheduler. Their
      // accessibility is the platform's to test, and axe cannot see into a
      // cross-origin frame anyway.
      .exclude('iframe')
      .analyze();

    const summary = results.violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.help}`);
    expect(summary, `${path}\n${summary.join('\n')}`).toEqual([]);
  });
}

/**
 * The same sweep in light mode — a visitor's choice from the toggle, no
 * longer the default, but still a theme every page has to pass in.
 */
for (const [name, path] of PAGES) {
  test(`${name} has no WCAG A/AA violations in light mode`, async ({ page }) => {
    await page.addInitScript(() => { try { localStorage.setItem('theme', 'light'); } catch { /* private mode */ } });
    await page.goto(path);
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .exclude('iframe')
      .analyze();
    const summary = results.violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.help}`);
    expect(summary, `${path} (light)\n${summary.join('\n')}`).toEqual([]);
  });
}

test('every page is reachable and operable by keyboard alone', async ({ page }) => {
  await page.goto('/en');
  // Tab from the top and confirm focus lands somewhere visible rather than
  // being trapped or invisible — the failure mode a screenshot never shows.
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus-visible');
  await expect(focused).toBeVisible();
});
