import { FOCUS_IDS, FOCUS_LINKS, type FocusId } from './home/focus';
import { BUILD_ANCHOR } from './service-groups';

/**
 * The site's navigation, defined once for the header, the phone menu and the
 * footer. Labels live under `nav.*` in messages/*.json.
 *
 * "Home" is gone (the wordmark is the way home), and Insights and Contact
 * moved out of the bar: the bar's job is the four things BIS does and a way
 * to book, and the booking button is the contact link.
 */
export const PILLAR_LINKS: readonly { id: FocusId; href: string }[] = FOCUS_IDS.map((id) => ({ id, href: FOCUS_LINKS[id] }));

/** Websites and apps on /services: under the four, not among them. */
export const BUILD_LINK = `/services#${BUILD_ANCHOR}`;

/** The bar, after Services. */
export const PRIMARY_NAV = [
  { href: '/work', key: 'work' },
  { href: '/industries', key: 'industries' },
  { href: '/platform', key: 'platform' },
  { href: '/about', key: 'about' },
] as const;

/** Only in the phone menu and the footer. */
export const SECONDARY_NAV = [
  { href: '/insights', key: 'insights' },
  { href: '/contact', key: 'contact' },
] as const;

/** Where "Book a free assessment" leads, everywhere it appears. */
export const BOOK_HREF = '/contact';
