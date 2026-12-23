'use client';

import type { ReactNode } from 'react';
import { useOnScreen } from './useOnScreen';

/**
 * The stage a scene plays on. Its only job beyond the markup is to stop the
 * loop while the scene is off screen, so several looping scenes on one page
 * cost nothing until the reader reaches them. Without JavaScript the scene
 * simply plays. The visitor's own pause is `MotionSwitch`'s job.
 */
export function ScenePlayer({ kind, band = false, children }: { kind: string; band?: boolean; children: ReactNode }) {
  const { ref, onScreen } = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} className={band ? 'scene scene-band' : 'scene'} data-scene={kind} data-paused={onScreen ? undefined : ''} aria-hidden="true">
      {children}
    </div>
  );
}
