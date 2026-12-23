/**
 * Whether the site's moving artwork is moving: the river behind the home page,
 * the scenes (ServiceScene, IndustryScene) and the pillar glyphs.
 *
 * It plays by itself for everyone, including a visitor whose device asks for
 * less motion (owner's decision, 2026-12-23). What stops it is the pause
 * button on every page that has any (`MotionControl`), and that choice is kept
 * in this browser, so nobody has to press it twice. The accessibility
 * statement says exactly this (`accessibility.practice3`): change one and the
 * other has to follow. The key keeps its first name, so a visitor who paused
 * the river before the scenes joined it stays paused.
 */
export const MOTION_KEY = 'bis-background-motion';

let chosen: boolean | undefined;
const listeners = new Set<() => void>();

export function isMoving(): boolean {
  if (chosen !== undefined) return chosen;
  try {
    return window.localStorage.getItem(MOTION_KEY) !== 'off';
  } catch {
    return true; // storage blocked: no choice to honour
  }
}

export function setMoving(next: boolean): void {
  // Held in memory as well, so the button works where storage is blocked.
  chosen = next;
  try {
    window.localStorage.setItem(MOTION_KEY, next ? 'on' : 'off');
  } catch {
    /* the choice lasts for this visit */
  }
  listeners.forEach((l) => l());
}

export function subscribeMotion(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => { listeners.delete(onChange); };
}

/** Tests only: forget the choice held in memory. */
export function resetMotion(): void {
  chosen = undefined;
}
