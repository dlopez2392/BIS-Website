import { heroShot, shotSrc, tourShot } from '@/lib/platform-tour';
import { PRISM_URL } from '@/lib/work';
import { FOCUS_IDS, type FocusId } from './focus';

/**
 * What an example IS, said on its card as a dot and a word:
 *   live    — ours, running now, and the link opens it;
 *   client  — a site we built for a client who is named, with their say-so;
 *   demo    — a full site we built for a business that does not exist, which
 *             says so on its own pages;
 *   concept — a picture of something we could build: our own screen design
 *             with sample data, over a photograph made with AI. The section
 *             says so under the cards.
 * The page promises every example says which it is, so nothing here is
 * unlabelled, and a concept is never worded as delivered work.
 */
export type ExampleStatus = 'live' | 'client' | 'demo' | 'concept';
export const EXAMPLE_STATUSES = ['live', 'client', 'demo', 'concept'] as const satisfies readonly ExampleStatus[];

/**
 * Where an example is filed in the gallery: one of the four pillars, or
 * `build`, the websites and apps BIS also makes. `build` is a filter here and
 * a line on the page, not a pillar (see focus.ts).
 */
export type WorkArea = FocusId | 'build';
export const WORK_AREAS = [...FOCUS_IDS, 'build'] as const satisfies readonly WorkArea[];

export interface WorkExample {
  /** Also the key under `home.examples.items`. */
  id: string;
  area: WorkArea;
  status: ExampleStatus;
  src: string;
  width: number;
  height: number;
  href: string;
  external?: boolean;
  /**
   * More screens of the same thing. An example drawn with these is a
   * feature: it takes a whole row and shows them (see ExampleCardItem). Their
   * alt text is `shots.<id>` under the example's own copy.
   */
  shots?: readonly { id: string; src: string; width: number; height: number }[];
}

const EX = { width: 1600, height: 1000 };
const ex = (name: string, version = 1) => `/work/examples/${name}.${version}.webp`;

/** How many cards the home gallery shows before "Show all". */
export const GALLERY_INITIAL = 8;

/**
 * Which examples the home gallery draws as features, first and second. Named
 * here rather than read from `shots`, because /work also makes a feature of
 * Valdarno: the platform has its own case there, not a card.
 */
export const HOME_FEATURES: readonly string[] = ['civic', 'platform'];

/**
 * The examples on the home page, in the order they are shown. The first eight
 * (GALLERY_INITIAL) are what the gallery shows before "Show all": two features
 * across the top, then two rows that cover every pillar, AI and automation
 * running live, two demo sites, and a concept each for IT and cybersecurity.
 *
 * Civic Monitor Group leads (owner, 2026-12-31): a client's real site that also
 * shows what we can build. The BIS Platform is the second feature, in the
 * place Valdarno had (owner, 2026-12-31). RLC Lumber is last (owner,
 * 2026-12-27). 956 Woodworks came off that day because its domain stopped
 * serving the site. The platform captures follow the page's language (see
 * `shotSrc`).
 */
export function workExamples(locale: string): WorkExample[] {
  const call = tourShot('spanish');
  const shot = (id: 'calls' | 'pipeline') => {
    const s = tourShot(id);
    return { id, src: shotSrc(s, locale), width: s.width, height: s.height };
  };
  return [
    {
      // The site is bilingual, so the link opens it in the reader's language.
      id: 'civic', area: 'build', status: 'client', src: ex('civic-monitor'), ...EX, href: `https://civicmonitorgroup.com/${locale}`, external: true,
      shots: [{ id: 'dashboard', src: ex('civic-monitor-dashboard'), ...EX }, { id: 'day', src: ex('civic-monitor-day'), ...EX }],
    },
    {
      id: 'platform', area: 'automation', status: 'live', src: shotSrc(heroShot, locale), width: heroShot.width, height: heroShot.height, href: '/platform',
      shots: [shot('calls'), shot('pipeline')],
    },
    { id: 'sofia', area: 'ai', status: 'live', src: shotSrc(call, locale), width: call.width, height: call.height, href: '/work#sofia' },
    {
      id: 'valdarno', area: 'build', status: 'demo', src: ex('valdarno-demo', 2), ...EX, href: 'https://valdarno-concept.vercel.app', external: true,
      shots: [{ id: 'movement', src: ex('valdarno-movement'), ...EX }, { id: 'configure', src: ex('valdarno-configure'), ...EX }],
    },
    { id: 'vela', area: 'build', status: 'demo', src: ex('vela-ortiz-demo', 2), ...EX, href: 'https://vela-ortiz-demo.vercel.app', external: true },
    { id: 'sunroom', area: 'build', status: 'demo', src: ex('sunroom-demo'), ...EX, href: 'https://sunroom-childcare-demo.vercel.app', external: true },
    { id: 'conceptIt', area: 'it', status: 'concept', src: ex('concept-it-report', 2), ...EX, href: '/contact' },
    { id: 'conceptSecurity', area: 'security', status: 'concept', src: ex('concept-phishing-drill', 2), ...EX, href: '/contact' },
    { id: 'prism', area: 'build', status: 'live', src: '/work/prism/overview-desktop-dark.1.webp', width: 1600, height: 1000, href: PRISM_URL, external: true },
    { id: 'conceptApp', area: 'build', status: 'concept', src: ex('concept-field-app', 2), ...EX, href: '/contact' },
    { id: 'conceptAi', area: 'automation', status: 'concept', src: ex('concept-ai-intake', 2), ...EX, href: '/contact' },
    { id: 'rlc', area: 'build', status: 'client', src: ex('rlc-lumber'), ...EX, href: 'https://rlclumber.com', external: true },
  ];
}

/** Text keys every example must define in both locales. */
export const exampleTextKeys = ['title', 'body', 'link', 'alt'] as const;
