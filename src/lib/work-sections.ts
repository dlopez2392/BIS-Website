import { FOCUS_LINKS } from './home/focus';
import { EXAMPLE_STATUSES, workExamples, type ExampleStatus, type WorkArea, type WorkExample } from './home/examples';
import { BUILD_LINK } from './nav';
import { workCases, type WorkCase, type WorkCaseId } from './work';

/**
 * /work, section by section: the four pillars in the order the whole site
 * names them, then the websites and apps BIS also builds.
 *
 * A section holds the gallery cards filed under its area and, where there is
 * one, the long case (Sofía, the Resaca Air demo, Prism). `caseCard` is the
 * gallery card that only points at that case; it is left out here, because a
 * card linking to the article directly above it is a link to nowhere.
 *
 * `links` are things a visitor can open in the area that are not cards. They
 * matter most where there is no case: nobody's network is ours to publish,
 * so IT and cybersecurity show a concept and say where the real thing is.
 */
export interface WorkSection {
  area: WorkArea;
  caseId?: WorkCaseId;
  caseCard?: string;
  /** What the section opens on: the case, or the cards. */
  lead: 'case' | 'cards';
  /** Where the service itself is described. */
  service: string;
  /** Copy lives at `work.areas.<area>.links.<id>`. */
  links: readonly { id: string; href: string }[];
}

export const WORK_SECTIONS: readonly WorkSection[] = [
  { area: 'ai', caseId: 'sofia', caseCard: 'sofia', lead: 'case', service: FOCUS_LINKS.ai, links: [] },
  {
    area: 'automation', caseId: 'resaca', caseCard: 'platform', lead: 'case', service: FOCUS_LINKS.automation,
    links: [{ id: 'hours', href: '/tools/first-hour-back' }],
  },
  {
    area: 'it', lead: 'cards', service: FOCUS_LINKS.it,
    links: [{ id: 'capabilities', href: '/capabilities' }, { id: 'process', href: '/how-we-work' }],
  },
  {
    area: 'security', lead: 'cards', service: FOCUS_LINKS.security,
    links: [{ id: 'check', href: '/tools/security-check' }, { id: 'readiness', href: '/services/cyber-insurance-readiness' }],
  },
  // The demo sites first, then our own app: they show the most of what we
  // can build (see workExamples for the order).
  { area: 'build', caseId: 'prism', caseCard: 'prism', lead: 'cards', service: BUILD_LINK, links: [] },
];

/** The text keys every section defines in both locales. */
export const workSectionTextKeys = ['title', 'lead', 'serviceLink'] as const;

export interface ResolvedWorkSection extends WorkSection {
  entry?: WorkCase;
  cards: WorkExample[];
}

/** Each section with its case and its cards, for the page's language. */
export function workSections(locale: string): ResolvedWorkSection[] {
  const examples = workExamples(locale);
  return WORK_SECTIONS.map((section) => ({
    ...section,
    entry: workCases.find((c) => c.id === section.caseId),
    cards: examples.filter((x) => x.area === section.area && x.id !== section.caseCard),
  }));
}

/**
 * How many things on /work are live, a client's, a demo or a concept: the
 * cases and the cards the page shows, counted once each. The legend at the
 * top of the page prints these, so they are derived, never typed.
 */
export function workStatusCounts(locale: string): Record<ExampleStatus, number> {
  const counts = Object.fromEntries(EXAMPLE_STATUSES.map((s) => [s, 0])) as Record<ExampleStatus, number>;
  for (const section of workSections(locale)) {
    if (section.entry) counts[section.entry.status] += 1;
    for (const card of section.cards) counts[card.status] += 1;
  }
  return counts;
}
