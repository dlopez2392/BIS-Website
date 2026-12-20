/**
 * The automation showcase: three everyday jobs, each told twice, by hand and
 * then automated. They are the three kinds of automation BIS sells (owner's
 * list, 2026-12-20): lead follow-up, document and data entry, and Microsoft
 * 365 workflows. Nothing else is advertised here.
 *
 * Copy lives under `home.flows.items.<id>`: `tab`, `before` and `after`, the
 * two lists the same length so the steps line up side by side.
 */
export const FLOW_IDS = ['lead', 'paper', 'approval'] as const;
export type FlowId = (typeof FLOW_IDS)[number];

/** Steps on each side of every flow. */
export const FLOW_STEPS = 4;
