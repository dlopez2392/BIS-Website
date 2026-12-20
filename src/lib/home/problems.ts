import type { FocusId } from './focus';

/**
 * "Start with what hurts": the sentences an owner actually says, each mapped
 * to the pillar that answers it and to a first step that costs nothing. A
 * visitor rarely knows whether their problem is "AI" or "automation"; they
 * know the phone rang while they were on a ladder.
 *
 * Copy lives under `home.start.items.<id>`: `say` (their words), `title` and
 * `answer` (ours), and `step` (the label of the free first step).
 */
export interface Problem {
  id: string;
  pillar: FocusId;
  /** The free first step: a tool, a page, or a section of the home page. */
  step: string;
}

export const PROBLEMS: readonly Problem[] = [
  { id: 'phones', pillar: 'ai', step: '/#talk-to-sofia' },
  { id: 'retype', pillar: 'automation', step: '/tools/first-hour-back' },
  { id: 'followup', pillar: 'automation', step: '/platform' },
  { id: 'itgone', pillar: 'it', step: '/contact' },
  { id: 'insurance', pillar: 'security', step: '/services/cyber-insurance-readiness' },
  { id: 'exposed', pillar: 'security', step: '/tools/security-check' },
];

export const problemTextKeys = ['say', 'title', 'answer', 'step'] as const;
