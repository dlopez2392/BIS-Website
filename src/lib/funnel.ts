/**
 * The last button a visitor pressed on the way to a lead: which one, and on
 * which page. A finished booking or form (`assessment_booked`,
 * `lead_submitted`; see PlatformEmbed) reports it as `via`, so a lead can be
 * traced to the button that sent it and not only to the page it ended on.
 *
 * Kept in memory, on purpose. It survives the site's own page changes, which
 * do not reload the document, and is gone on a reload or a new tab. Nothing
 * is written to the browser's storage and nothing identifies the visitor,
 * which is what the privacy page promises ("cookieless analytics").
 */
let last: string | null = null;

/** What a lead reports when no tracked button was pressed first. */
export const DIRECT = 'direct';

export function rememberCta(cta: string, path: string): void {
  last = `${cta}@${path}`;
}

export function lastCta(): string {
  return last ?? DIRECT;
}

/** Tests only: start from a visitor who has pressed nothing. */
export function forgetCta(): void {
  last = null;
}
