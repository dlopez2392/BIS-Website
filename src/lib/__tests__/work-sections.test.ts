import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { FOCUS_IDS } from '../home/focus';
import { EXAMPLE_STATUSES, WORK_AREAS, workExamples } from '../home/examples';
import { workCases } from '../work';
import { WORK_SECTIONS, workSections, workSectionTextKeys, workStatusCounts } from '../work-sections';

const read = (f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'messages', f), 'utf8'));
const locales = { en: read('en.json'), es: read('es.json') } as const;

/**
 * /work is filed by the four pillars. These pin the filing itself: one
 * section per area in the site's order, every example and every case shown
 * exactly once, and the copy for each in both languages.
 */
describe('work sections', () => {
  it('has one section per area: the four pillars in the site\'s order, then websites and apps', () => {
    expect(WORK_SECTIONS.map((s) => s.area)).toEqual([...FOCUS_IDS, 'build']);
    expect(WORK_SECTIONS.map((s) => s.area)).toEqual([...WORK_AREAS]);
  });

  it('shows every case exactly once', () => {
    const shown = WORK_SECTIONS.map((s) => s.caseId).filter(Boolean).sort();
    expect(shown).toEqual(workCases.map((c) => c.id).sort());
  });

  it('shows every gallery example exactly once: as a card, or as the case its card stands for', () => {
    for (const locale of ['en', 'es']) {
      const sections = workSections(locale);
      const cards = sections.flatMap((s) => s.cards.map((c) => c.id));
      const stoodFor = WORK_SECTIONS.map((s) => s.caseCard).filter(Boolean) as string[];
      expect(new Set(cards).size, 'no card twice').toBe(cards.length);
      expect([...cards, ...stoodFor].sort()).toEqual(workExamples(locale).map((x) => x.id).sort());
      for (const s of sections) for (const c of s.cards) expect(c.area, c.id).toBe(s.area);
    }
  });

  it('leaves out only a card that stands for the case in its own section', () => {
    const ids = workExamples('en').map((x) => x.id);
    for (const s of WORK_SECTIONS) {
      if (!s.caseCard) continue;
      expect(s.caseId, `${s.area} names a card to leave out, so it must show a case`).toBeTruthy();
      expect(ids, s.caseCard).toContain(s.caseCard);
      expect(workExamples('en').find((x) => x.id === s.caseCard)?.area).toBe(s.area);
    }
  });

  it('gives every section something to show', () => {
    for (const s of workSections('en')) {
      expect((s.entry ? 1 : 0) + s.cards.length, s.area).toBeGreaterThan(0);
    }
  });

  it('counts each status from what the page shows, and the counts add up', () => {
    const counts = workStatusCounts('en');
    const total = EXAMPLE_STATUSES.reduce((n, s) => n + counts[s], 0);
    const shown = workSections('en').reduce((n, s) => n + (s.entry ? 1 : 0) + s.cards.length, 0);
    expect(total).toBe(shown);
    // The demo account is counted as a demo, not as live work.
    expect(workCases.find((c) => c.id === 'resaca')?.status).toBe('demo');
    for (const status of EXAMPLE_STATUSES) expect(counts[status], status).toBeGreaterThan(0);
  });

  it('never calls a concept or a demo "client" work', () => {
    const clients = workSections('en').flatMap((s) => s.cards).filter((c) => c.status === 'client').map((c) => c.id).sort();
    expect(clients).toEqual(['rlc', 'woodworks']);
  });

  it('has the copy for every section and every link in both locales', () => {
    for (const [locale, messages] of Object.entries(locales)) {
      for (const s of WORK_SECTIONS) {
        const entry = messages.work.areas[s.area];
        expect(entry, `${locale} work.areas.${s.area}`).toBeTruthy();
        for (const key of workSectionTextKeys) {
          expect(typeof entry[key] === 'string' && entry[key].trim() !== '', `${locale} ${s.area}.${key}`).toBe(true);
        }
        for (const link of s.links) {
          expect(typeof entry.links?.[link.id], `${locale} ${s.area}.links.${link.id}`).toBe('string');
          expect(link.href.startsWith('/'), link.href).toBe(true);
        }
        expect(Object.keys(entry.links ?? {}).sort(), `${locale} ${s.area} has no unused link copy`).toEqual(s.links.map((l) => l.id).sort());
      }
      for (const status of EXAMPLE_STATUSES) {
        expect(typeof messages.work.legend[status], `${locale} work.legend.${status}`).toBe('string');
      }
      for (const key of ['title', 'count']) expect(typeof messages.work.legend[key], `${locale} legend.${key}`).toBe('string');
      expect(messages.work.legend.count).toContain('{count}');
      for (const key of ['jumpLabel', 'moreLabel']) expect(typeof messages.work[key], `${locale} work.${key}`).toBe('string');
    }
  });

  it('says in both languages that a concept is not delivered work', () => {
    expect(locales.en.work.legend.concept).toMatch(/Not delivered work/);
    expect(locales.es.work.legend.concept).toMatch(/No es trabajo entregado/);
  });
});
