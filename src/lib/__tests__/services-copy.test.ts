import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { SERVICES_FAQ, faqItemIds } from '../faq';
import { SERVICE_ANCHORS, SERVICE_GROUP_IDS } from '../service-groups';
import { FOCUS_IDS } from '../home/focus';

const read = (f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'messages', f), 'utf8'));
const en = read('en.json');
const es = read('es.json');

// The /services sections read these through t.raw, which returns whatever is
// there: a missing or mismatched list renders a short or empty column in one
// language instead of failing the build.
const LISTS = ['needIf', 'get'] as const;

describe('services page copy', () => {
  it('has the same lists, item for item, in EN and ES for every service', () => {
    const sections = [
      ...SERVICE_GROUP_IDS.map((g) => [g, en.services.detail[g], es.services.detail[g]] as const),
      ['build', en.services.build, es.services.build] as const,
      ['platform', en.services.platform, es.services.platform] as const,
    ];
    for (const [name, e, s] of sections) {
      for (const list of LISTS) {
        expect(Array.isArray(e?.[list]) && e[list].length > 0, `en ${name}.${list}`).toBe(true);
        expect(s?.[list]?.length, `es ${name}.${list}`).toBe(e[list].length);
      }
      for (const key of ['outcome', 'firstStep', 'cta']) {
        expect(e?.[key], `en ${name}.${key}`).toBeTruthy();
        expect(s?.[key], `es ${name}.${key}`).toBeTruthy();
      }
    }
  });

  it('has one group per pillar, in the pillars’ order, each with its title, body and proof in both languages', () => {
    // The home page, the menu, the footer and this page must say the same
    // four things in the same order; they once said three different lists.
    expect(SERVICE_GROUP_IDS.map((g) => SERVICE_ANCHORS[g])).toEqual([...FOCUS_IDS]);
    for (const g of SERVICE_GROUP_IDS) {
      for (const key of ['Title', 'Body', 'Proof']) {
        expect(en.services[`${g}${key}`], `en ${g}${key}`).toBeTruthy();
        expect(es.services[`${g}${key}`], `es ${g}${key}`).toBeTruthy();
      }
      expect(es.services[`${g}Bullets`]?.length, `es ${g}Bullets`).toBe(en.services[`${g}Bullets`].length);
    }
  });

  it('advertises only the automations and IT services the owner confirmed', () => {
    // Owner's list, 2026-12-20. Accounting and invoicing automation was
    // offered as an option and not chosen, so it is not sold here.
    const automation = JSON.stringify([en.services.detail.g2, en.services.g2Body, en.services.g2Bullets]);
    expect(automation).toMatch(/Microsoft 365/);
    expect(automation).toMatch(/follow-up/i);
    expect(automation).toMatch(/without retyping/);
    expect(automation).not.toMatch(/invoic|QuickBooks|accounting/i);
    const it = JSON.stringify(en.services.detail.g3);
    expect(it).toMatch(/monthly plan/);
    expect(it).toMatch(/fixed scope/);
    const security = JSON.stringify(en.services.detail.g4);
    expect(security).toMatch(/Two-step sign-in/);
    expect(security).toMatch(/Cyber-insurance readiness/);
  });

  it('asks only questions the FAQ page answers', () => {
    for (const id of SERVICES_FAQ) expect(faqItemIds).toContain(id);
  });
});
