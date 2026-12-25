'use client';

import type { ReactNode } from 'react';
import type { FocusId } from '@/lib/home/focus';
import { useOnScreen } from './useOnScreen';

/**
 * A pillar's mark, big enough to move: the same subject as its small
 * `PillarIcon`, so the two read as one family.
 *
 * - ai:         a spark turns while two smaller ones answer it.
 * - automation: a piece of work travels from one box to the next.
 * - it:         a pulse crosses a screen that is being looked after.
 * - security:   a shield, and the check that goes on it.
 *
 * Decorative, like the small mark: the pillar's name is beside it. A page that
 * carries one must carry the pause button too (`MotionControl`).
 */
const GLYPHS: Record<FocusId, ReactNode> = {
  ai: (
    <>
      <path className="gl-star" d="M16 7 L18.6 14.4 L26 17 L18.6 19.6 L16 27 L13.4 19.6 L6 17 L13.4 14.4 Z" />
      <path className="gl-twinkle gl-lit-fill" d="M26 2 L27.3 5.7 L31 7 L27.3 8.3 L26 12 L24.7 8.3 L21 7 L24.7 5.7 Z" />
      <circle className="gl-twinkle gl-twinkle-b gl-lit-fill" cx="5" cy="27" r="2.4" />
    </>
  ),
  automation: (
    <>
      <path d="M8 14 V21 a4 4 0 0 0 4 4 H18" />
      <rect className="gl-node gl-node-b" x="2.5" y="2.5" width="11" height="11" rx="3" />
      <rect className="gl-node" x="18.5" y="19.5" width="11" height="11" rx="3" />
      <circle className="gl-ride gl-lit-fill" cx="8" cy="8" r="3" />
    </>
  ),
  it: (
    <>
      <rect x="2.5" y="4" width="27" height="19" rx="3.5" />
      <path d="M11 29 H21 M16 23 V29" />
      <path opacity=".3" d="M6 14 H11 L14 9 L18 18 L21 14 H26" />
      <path className="gl-beat gl-lit" pathLength={100} d="M6 14 H11 L14 9 L18 18 L21 14 H26" />
    </>
  ),
  security: (
    <>
      <path className="gl-shield" d="M16 2.5 L27.5 7 V15.5 C27.5 22.8 22.5 27.6 16 29.8 C9.5 27.6 4.5 22.8 4.5 15.5 V7 Z" />
      <path className="gl-draw gl-lit" pathLength={100} d="M10.5 16 L14.6 20 L21.8 12.2" />
    </>
  ),
};

export function PillarGlyph({ id }: { id: FocusId }) {
  const { ref, onScreen } = useOnScreen<HTMLSpanElement>();
  return (
    <span ref={ref} aria-hidden="true" className="pillar-ic glyph" data-pillar-glyph={id} data-paused={onScreen ? undefined : ''}>
      <svg viewBox="0 0 32 32">{GLYPHS[id]}</svg>
    </span>
  );
}
