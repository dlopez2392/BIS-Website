/**
 * Whether the home page's background is moving.
 *
 * A visitor's own press of the button outranks their device's reduced-motion
 * setting, in both directions: someone whose device asks for less motion can
 * still choose to see the river move, and anyone can stop it. The choice is
 * kept in this browser only. Until they choose, the device setting decides.
 */
export const MOTION_KEY = 'bis-background-motion';
const QUERY = '(prefers-reduced-motion: reduce)';

let chosen: boolean | undefined;
const listeners = new Set<() => void>();

/** A blocked or empty store means "no choice made", never an error. */
function readChoice(): boolean | null {
  try {
    const stored = window.localStorage.getItem(MOTION_KEY);
    return stored === 'on' ? true : stored === 'off' ? false : null;
  } catch {
    return null;
  }
}

export function isMoving(): boolean {
  const choice = chosen ?? readChoice();
  if (choice !== null) return choice;
  return !(window.matchMedia?.(QUERY).matches ?? false);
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
  const media = window.matchMedia?.(QUERY);
  media?.addEventListener('change', onChange);
  return () => {
    listeners.delete(onChange);
    media?.removeEventListener('change', onChange);
  };
}

/** Tests only: forget the choice held in memory. */
export function resetMotion(): void {
  chosen = undefined;
}
