import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  FOCUS_IDS, STILL_FOCUS_IDS, FOCUS_LINKS, FOCUS_PANEL_LINES, focusTextKeys, focusPanelTextKeys,
} from '../home/focus';
import { HOME_FEATURES, workExamples, exampleTextKeys, EXAMPLE_STATUSES } from '../home/examples';

const read = (f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'messages', f), 'utf8'));
const locales = { en: read('en.json'), es: read('es.json') } as const;
const pub = (p: string) => path.join(process.cwd(), 'public', p);

describe('the home page’s four pillars', () => {
  it('are AI, automation, IT and cybersecurity, in that order', () => {
    expect([...FOCUS_IDS]).toEqual(['ai', 'automation', 'it', 'security']);
  });

  it('has every area’s copy in both languages', () => {
    for (const [locale, m] of Object.entries(locales)) {
      for (const id of FOCUS_IDS) {
        for (const key of focusTextKeys) {
          expect(m.home.focus[id]?.[key], `${locale} focus.${id}.${key}`).toBeTruthy();
        }
        expect(FOCUS_LINKS[id].startsWith('/'), id).toBe(true);
      }
    }
  });

  it('gives each still panel its three layers in both languages: one exchange, a record, a strip', () => {
    for (const [locale, m] of Object.entries(locales)) {
      for (const id of STILL_FOCUS_IDS) {
        const p = m.home.focus[id];
        for (const key of focusPanelTextKeys) expect(p[key], `${locale} focus.${id}.${key}`).toBeTruthy();
        expect(p.lines, `${locale} focus.${id}.lines`).toHaveLength(FOCUS_PANEL_LINES);
        expect(p.record.length, `${locale} focus.${id}.record`).toBe(locales.en.home.focus[id].record.length);
        for (const row of p.record) expect(row.k && row.v, `${locale} focus.${id}.record`).toBeTruthy();
      }
    }
  });

  it('says in both languages that a still panel is an example, not a client’s words', () => {
    expect(locales.en.home.focus.note).toMatch(/not a client/);
    expect(locales.es.home.focus.note).toMatch(/no las palabras de un cliente/);
    for (const id of STILL_FOCUS_IDS) {
      expect(locales.en.home.focus[id].status).toBe('Example');
      expect(locales.es.home.focus[id].status).toBe('Ejemplo');
    }
  });
});

describe('the home page’s work examples', () => {
  const examples = workExamples('en');

  it('has unique ids and copy for every example in both languages', () => {
    expect(new Set(examples.map((x) => x.id)).size).toBe(examples.length);
    for (const [locale, m] of Object.entries(locales)) {
      for (const x of examples) {
        for (const key of exampleTextKeys) {
          expect(m.home.examples.items[x.id]?.[key], `${locale} examples.${x.id}.${key}`).toBeTruthy();
        }
      }
      for (const status of EXAMPLE_STATUSES) expect(m.home.examples.status[status], `${locale} ${status}`).toBeTruthy();
    }
  });

  it('shows at least one example for each of the four pillars', () => {
    for (const id of FOCUS_IDS) expect(examples.some((x) => x.area === id), id).toBe(true);
  });

  it('has two features, and they come first', () => {
    // Each takes a row of its own, so anywhere else it leaves holes in the row
    // above it. Two at most: the client's site and our own platform.
    expect(examples.slice(0, HOME_FEATURES.length).map((x) => x.id)).toEqual([...HOME_FEATURES]);
    expect(HOME_FEATURES).toEqual(['civic', 'platform']);
    expect(examples.slice(0, 2).every((x) => x.shots?.length === 2)).toBe(true);
  });

  it('opens the websites with Civic Monitor Group, then the demos, and leaves RLC to last', () => {
    const build = examples.filter((x) => x.area === 'build').map((x) => x.id);
    expect(build.slice(0, 4)).toEqual(['civic', 'valdarno', 'vela', 'sunroom']);
    expect(build.at(-1)).toBe('rlc');
  });

  it('describes every extra screen of a feature in both languages', () => {
    for (const x of examples) {
      for (const [locale, m] of Object.entries(locales)) {
        expect(Object.keys(m.home.examples.items[x.id].shots ?? {}).sort(), `${locale} ${x.id}`).toEqual((x.shots ?? []).map((s) => s.id).sort());
      }
    }
  });

  it('never words a concept or a demo as delivered work', () => {
    for (const x of examples) {
      const en = locales.en.home.examples.items[x.id].body as string;
      const es = locales.es.home.examples.items[x.id].body as string;
      if (x.status === 'concept') {
        expect(en, x.id).toMatch(/concept|Sample data/i);
        expect(es, x.id).toMatch(/concepto|Datos de muestra/i);
        // A concept leads to a conversation, not to a site that does not exist.
        expect(x.href, x.id).toBe('/contact');
      }
      if (x.status === 'demo') {
        expect(en, x.id).toMatch(/fictional/);
        expect(es, x.id).toMatch(/fictici[oa]/);
      }
      // "Client" is a claim about a real business: only the two the
      // owner confirmed (2026-11-10, 2026-12-31), said to be a client and linking to its site.
      if (x.status === 'client') {
        expect(['civic', 'rlc'], x.id).toContain(x.id);
        expect(en, x.id).toMatch(/for a client/);
        expect(es, x.id).toMatch(/para un cliente/);
        expect(x.external, x.id).toBe(true);
      }
    }
  });

  it('links out only over https, and only for examples that live elsewhere', () => {
    for (const x of examples) {
      if (x.external) expect(x.href.startsWith('https://'), x.href).toBe(true);
      else expect(x.href.startsWith('/'), x.href).toBe(true);
    }
  });

  it('has every image on disk at the declared size, in both languages', async () => {
    for (const locale of ['en', 'es']) {
      for (const x of workExamples(locale)) {
        expect(fs.existsSync(pub(x.src)), x.src).toBe(true);
        const meta = await sharp(pub(x.src)).metadata();
        expect([meta.width, meta.height], x.src).toEqual([x.width, x.height]);
        for (const s of x.shots ?? []) {
          const m = await sharp(pub(s.src)).metadata();
          expect([m.width, m.height], s.src).toEqual([s.width, s.height]);
        }
      }
    }
  });
});
