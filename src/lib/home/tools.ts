/**
 * The free things a visitor can do without talking to anyone. They were
 * linked from the footer and little else; the home page now gives them a row
 * of their own, because they are the lowest-effort way to start.
 *
 * Copy lives under `home.tools.items.<id>`: `title`, `body` and `meta`.
 */
export const FREE_TOOLS = [
  { id: 'security', href: '/tools/security-check' },
  { id: 'hours', href: '/tools/first-hour-back' },
  { id: 'aiChecklist', href: '/resources/ai-readiness-checklist' },
  { id: 'cyberGuide', href: '/resources/cybersecurity-guide' },
] as const;

export const toolTextKeys = ['title', 'body', 'meta'] as const;
