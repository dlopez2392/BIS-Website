import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { capabilityFamilies, capabilityGroups, expertiseIds } from '../capabilities';
import { FOCUS_IDS } from '../../home/focus';

const read = (f: string) =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), 'messages', f), 'utf8'));
const en = read('en.json');
const es = read('es.json');

describe('capabilities data', () => {
  it('lists every product exactly once across all groups', () => {
    const all = capabilityGroups.flatMap((g) => g.items);
    const counts = new Map<string, number>();
    for (const x of all) counts.set(x, (counts.get(x) ?? 0) + 1);
    const dups = [...counts].filter(([, n]) => n > 1).map(([x]) => x);
    expect(dups).toEqual([]);
  });

  it('has an EN and ES heading for every group id', () => {
    for (const g of capabilityGroups) {
      expect(en.capabilities.groups[g.id], `en heading ${g.id}`).toBeTruthy();
      expect(es.capabilities.groups[g.id], `es heading ${g.id}`).toBeTruthy();
    }
  });

  it('has an EN and ES phrase for every expertise id', () => {
    for (const id of expertiseIds) {
      expect(en.capabilities.expertise[id], `en expertise ${id}`).toBeTruthy();
      expect(es.capabilities.expertise[id], `es expertise ${id}`).toBeTruthy();
    }
  });
});

describe('capability families', () => {
  it('file every group under exactly one family, and each family under a real pillar', () => {
    const filed = capabilityFamilies.flatMap((f) => f.groups);
    expect([...filed].sort()).toEqual(capabilityGroups.map((g) => g.id).sort());
    expect(new Set(filed).size).toBe(filed.length);
    for (const f of capabilityFamilies) expect(FOCUS_IDS, f.id).toContain(f.pillar);
  });

  it('have a title and a line in both languages, and the search has its words', () => {
    for (const locale of ['en', 'es']) {
      const m = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'messages', `${locale}.json`), 'utf8')).capabilities;
      for (const f of capabilityFamilies) {
        expect(m.families[f.id]?.title, `${locale} families.${f.id}.title`).toBeTruthy();
        expect(m.families[f.id]?.blurb, `${locale} families.${f.id}.blurb`).toBeTruthy();
      }
      for (const key of ['search', 'placeholder', 'clear', 'none', 'noneLink', 'familyLink']) expect(m[key], `${locale} ${key}`).toBeTruthy();
      // The page fills these in; a missing placeholder would print a bare sentence.
      expect(m.count).toContain('{shown}');
      expect(m.count).toContain('{total}');
      expect(m.idle).toContain('{total}');
    }
  });
});
