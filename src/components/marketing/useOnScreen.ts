'use client';
import { useEffect, useRef, useState } from 'react';

/** Whether an element is on screen, or about to be, so its loop can stop when
 *  nobody can see it. True until measured: without JavaScript a loop plays. */
export function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, onScreen };
}
