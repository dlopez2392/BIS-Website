import type { FocusId } from './home/focus';

/**
 * The service groups the site publishes, in order: the ids behind
 * `services.<id>Title` / `Body` / `Bullets` in messages/*.json. They are the
 * four pillars of home/focus.ts, one group each: AI, automation, IT and
 * cybersecurity. Structured data lists one Service per id, so a group added
 * to the copy without being added here is simply not announced to search
 * engines.
 */
export const SERVICE_GROUP_IDS = ['g1', 'g2', 'g3', 'g4'] as const;

/**
 * Where each group can be linked to on /services: its pillar's id. The
 * header menu, the home page's rows and the footer all point at a group, not
 * at the top of the page.
 */
export const SERVICE_ANCHORS = { g1: 'ai', g2: 'automation', g3: 'it', g4: 'security' } as const satisfies Record<(typeof SERVICE_GROUP_IDS)[number], FocusId>;

/** Websites and apps: sold, shown, and linked, but not one of the four. */
export const BUILD_ANCHOR = 'build';
