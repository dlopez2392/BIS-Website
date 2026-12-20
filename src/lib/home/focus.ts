/**
 * The four things BIS leads with, in the order every page says them: AI,
 * automation, IT and cybersecurity (owner's decision, 2026-12-20). The home
 * page, the header menu, the footer and /services all read this one list, so
 * a visitor never meets three different versions of what BIS does, which is
 * what the site had before. Copy lives under `home.focus.<id>`.
 *
 * Websites and apps are still built and still shown, as the secondary
 * "we also build" line and as their own filter in the work gallery
 * (`build` in WORK_AREAS, see examples.ts). They are not a fifth pillar.
 *
 * `ai` is the odd one out in the hero: its panel is the live call (LiveCall),
 * which already is the three layers this page is built on, a conversation,
 * the record it leaves and the line it adds to Monday's report. The other
 * three borrow that same shape with a still example.
 */
export const FOCUS_IDS = ['ai', 'automation', 'it', 'security'] as const;
export type FocusId = (typeof FOCUS_IDS)[number];

/** The three areas whose hero panel is a still example rather than the call. */
export const STILL_FOCUS_IDS = ['automation', 'it', 'security'] as const satisfies readonly FocusId[];
export type StillFocusId = (typeof STILL_FOCUS_IDS)[number];

/** Where each pillar leads: its own section of /services, anchored by its id. */
export const FOCUS_LINKS: Record<FocusId, string> = {
  ai: '/services#ai',
  automation: '/services#automation',
  it: '/services#it',
  security: '/services#security',
};

/** Text keys every area must define in both locales. */
export const focusTextKeys = ['tab', 'title', 'body', 'proofK', 'proof', 'link'] as const;

/** Extra keys the three still panels need. */
export const focusPanelTextKeys = ['head', 'meta', 'status', 'recTitle', 'stripK', 'strip'] as const;

/**
 * A still panel shows one exchange: what the owner says, and our answer. It
 * was four lines, as the live call shows, and read as clutter beside it.
 */
export const FOCUS_PANEL_LINES = 2;
