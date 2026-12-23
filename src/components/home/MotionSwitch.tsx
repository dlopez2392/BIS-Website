'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { isMoving, subscribeMotion } from '@/lib/home/motion';

/**
 * Carries the visitor's choice to everything drawn in CSS: `data-motion="off"`
 * on <html> freezes the scenes and the pillar glyphs (globals.css). It is in
 * the layout once, so one press holds on every page.
 */
export function MotionSwitch() {
  const moving = useSyncExternalStore(subscribeMotion, isMoving, () => true);
  useEffect(() => {
    const root = document.documentElement;
    if (moving) root.removeAttribute('data-motion');
    else root.setAttribute('data-motion', 'off');
  }, [moving]);
  return null;
}
