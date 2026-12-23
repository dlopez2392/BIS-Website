'use client';
import { useSyncExternalStore } from 'react';
import { Pause, Play } from 'lucide-react';
import { isMoving, setMoving, subscribeMotion } from '@/lib/home/motion';

/**
 * Plays or pauses the moving artwork, site-wide (lib/home/motion.ts). The label says what a press
 * will do, so it needs no `aria-pressed`. The server renders "pause", which is
 * right for everyone except a visitor who paused it before; that one corrects
 * itself on hydration.
 */
export function MotionToggle({ play, pause }: { play: string; pause: string }) {
  const moving = useSyncExternalStore(subscribeMotion, isMoving, () => true);
  const Icon = moving ? Pause : Play;
  return (
    <button type="button" className="hm-motion" data-motion-toggle onClick={() => setMoving(!moving)}>
      <Icon size={14} aria-hidden="true" />
      {moving ? pause : play}
    </button>
  );
}
