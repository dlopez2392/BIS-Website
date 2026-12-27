import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { FOCUS_IDS, FOCUS_LINKS } from '../home/focus';
import { PROBLEMS, problemTextKeys } from '../home/problems';
import { FLOW_IDS, FLOW_STEPS } from '../home/flows';
import { FREE_TOOLS, toolTextKeys } from '../home/tools';
import { GALLERY_INITIAL, workExamples, WORK_AREAS } from '../home/examples';
import { BOOK_HREF, BUILD_LINK, PILLAR_LINKS, PRIMARY_NAV, SECONDARY_NAV } from '../nav';
import { BUILD_ANCHOR, SERVICE_ANCHORS } from '../service-groups';

const root = process.cwd();
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(root, 'messages', f), 'utf8'));
const locales = { en: read('en.json'), es: read('es.json') } as const;
const source = (...p: string[]) => fs.readFileSync(path.join(root, 'src', ...p), 'utf8');

/** Does a site path have a page behind it? Hash links are checked against the page's source. */
function pageExists(href: string): boolean {
  const [pathname] = href.split('#');
  const dir = path.join(root, 'src', 'app', '[locale]', ...pathname.split('/').filter(Boolean));
  if (fs.existsSync(path.join(dir, 'page.tsx'))) return true;
  // /resources/<slug> and friends are one dynamic page.
  const parent = path.dirname(dir);
  return fs.existsSync(parent) && fs.readdirSync(parent).some((d) => d.startsWith('[') && fs.existsSync(path.join(parent, d, 'page.tsx')));
}

describe('start with what hurts', () => {
  it('has every problem’s copy in both languages, and files it under a real pillar', () => {
    expect(new Set(PROBLEMS.map((x) => x.id)).size).toBe(PROBLEMS.length);
    for (const x of PROBLEMS) {
      expect(FOCUS_IDS, x.id).toContain(x.pillar);
      for (const [locale, m] of Object.entries(locales)) {
        for (const key of problemTextKeys) expect(m.home.start.items[x.id]?.[key], `${locale} start.${x.id}.${key}`).toBeTruthy();
      }
    }
  });

  it('gives every pillar at least one problem, so none of the four is unreachable from here', () => {
    for (const id of FOCUS_IDS) expect(PROBLEMS.some((x) => x.pillar === id), id).toBe(true);
  });

  it('sends each first step somewhere that exists', () => {
    const home = source('app', '[locale]', 'page.tsx');
    for (const x of PROBLEMS) {
      if (x.step.startsWith('/#')) expect(home, x.id).toContain(`id="${x.step.slice(2)}"`);
      else expect(pageExists(x.step), `${x.id} -> ${x.step}`).toBe(true);
    }
  });
});

describe('the automation showcase', () => {
  it('tells each job twice, step for step, in both languages', () => {
    for (const [locale, m] of Object.entries(locales)) {
      for (const id of FLOW_IDS) {
        const flow = m.home.flows.items[id];
        expect(flow?.tab, `${locale} flows.${id}.tab`).toBeTruthy();
        expect(flow.before, `${locale} flows.${id}.before`).toHaveLength(FLOW_STEPS);
        expect(flow.after, `${locale} flows.${id}.after`).toHaveLength(FLOW_STEPS);
      }
    }
  });

  it('says they are examples and not a client’s numbers', () => {
    expect(locales.en.home.flows.note).toMatch(/Not a client/);
    expect(locales.es.home.flows.note).toMatch(/No son cifras de un cliente/);
  });
});

describe('the free tools', () => {
  it('each have their copy in both languages and a page behind them', () => {
    for (const tool of FREE_TOOLS) {
      expect(pageExists(tool.href), tool.href).toBe(true);
      for (const [locale, m] of Object.entries(locales)) {
        for (const key of toolTextKeys) expect(m.home.tools.items[tool.id]?.[key], `${locale} tools.${tool.id}.${key}`).toBeTruthy();
      }
    }
  });
});

describe('the navigation', () => {
  it('lists the four pillars, each anchored to its own section of /services', () => {
    expect(PILLAR_LINKS.map((p) => p.id)).toEqual([...FOCUS_IDS]);
    const services = source('app', '[locale]', 'services', 'page.tsx');
    for (const p of PILLAR_LINKS) {
      expect(p.href).toBe(FOCUS_LINKS[p.id]);
      expect(p.href).toBe(`/services#${p.id}`);
      // The section's id comes from SERVICE_ANCHORS, which the page reads.
      expect(Object.values(SERVICE_ANCHORS)).toContain(p.id);
    }
    expect(services).toContain('id={g.anchor}');
    expect(services).toContain('id={BUILD_ANCHOR}');
    expect(BUILD_LINK).toBe(`/services#${BUILD_ANCHOR}`);
  });

  it('labels every entry in both languages, and every entry has a page', () => {
    for (const [locale, m] of Object.entries(locales)) {
      for (const p of PILLAR_LINKS) {
        expect(m.nav.pillars[p.id]?.title, `${locale} nav.pillars.${p.id}.title`).toBeTruthy();
        expect(m.nav.pillars[p.id]?.line, `${locale} nav.pillars.${p.id}.line`).toBeTruthy();
        expect(m.footer[p.id], `${locale} footer.${p.id}`).toBeTruthy();
        // One name per pillar, wherever it is said.
        expect(m.nav.pillars[p.id].title).toBe(m.home.focus[p.id].title);
        expect(m.footer[p.id]).toBe(m.home.focus[p.id].title);
      }
      for (const key of ['book', 'bookShort', 'build', 'servicesAll', 'mainLabel']) expect(m.nav[key], `${locale} nav.${key}`).toBeTruthy();
      for (const it of [...PRIMARY_NAV, ...SECONDARY_NAV]) expect(m.nav[it.key], `${locale} nav.${it.key}`).toBeTruthy();
    }
    for (const it of [...PRIMARY_NAV, ...SECONDARY_NAV]) expect(pageExists(it.href), it.href).toBe(true);
    expect(pageExists(BOOK_HREF)).toBe(true);
  });

  it('has no Home link in the bar: the wordmark is the way home', () => {
    expect(PRIMARY_NAV.map((it) => it.href)).not.toContain('/');
  });
});

describe('the work gallery’s filters', () => {
  it('are the four pillars plus websites and apps, each with something to show', () => {
    expect([...WORK_AREAS]).toEqual([...FOCUS_IDS, 'build']);
    const examples = workExamples('en');
    for (const area of WORK_AREAS) expect(examples.some((x) => x.area === area), area).toBe(true);
    for (const m of Object.values(locales)) expect(m.home.examples.build).toBeTruthy();
  });

  it('shows every pillar in the cards on screen before "Show all"', () => {
    const first = workExamples('en').slice(0, GALLERY_INITIAL).map((x) => x.area);
    for (const id of FOCUS_IDS) expect(first, id).toContain(id);
  });
});
