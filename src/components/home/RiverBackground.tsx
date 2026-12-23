'use client';
import { useEffect, useRef } from 'react';
import { isMoving, subscribeMotion } from '@/lib/home/motion';

/**
 * The river behind the home page: one bright line of water winding through a
 * contour map, for the Rio Grande Valley. It is the page's only decoration.
 *
 * The land is a height field, sampled on a coarse grid and traced into contour
 * lines (marching squares), highest where it is farthest from the water. The
 * water is one curve drawn four times, wide and faint to narrow and bright,
 * with light running along it.
 *
 * Whether it moves is `lib/home/motion.ts`'s decision: the visitor's own
 * choice, then their device's reduced-motion setting. Still means one drawn
 * frame, redrawn only on resize or a theme change. Past the hero it fades back,
 * because from there on the page is mostly text.
 *
 * Cheap on purpose: ~30 frames a second, a device-pixel ratio capped at 1.5, a
 * grid that coarsens on big screens, nothing drawn while the tab is hidden,
 * nothing read from the page inside a frame, and no movement until the browser
 * is idle after load. The colours are the `--river-*` tokens.
 */

/** Cells the height field may use, whatever the screen: the cost of a frame. */
const MAX_CELLS = 9000;
const MIN_CELL = 13;
/** Contour heights drawn; every fourth is a stronger line, as on a map. */
const LEVELS = 11;
/** Where the clock starts: a frame that composes well behind the headline. */
const START_SECONDS = 20;
/** How far the background has faded once the hero has scrolled away. */
const FADED = 0.38;

/** The water's height at `u` (0 left, 1 right), as a share of the screen. */
const waterAt = (u: number, t: number) =>
  0.5 + 0.155 * Math.sin(u * 5.6 - t * 0.2) + 0.055 * Math.sin(u * 11.5 - t * 0.33 + 1.3) + 0.05 * Math.sin(u * 2.1 + t * 0.1);

export function RiverBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const root = document.documentElement;

    let W = 0, H = 0, dpr = 1, cell = MIN_CELL, stretch = 1;
    let field = new Float32Array(0), nx = 0, ny = 0;
    let violet = '', blue = '', cyan = '', glint = '', dark = true;
    let thin: CanvasGradient | null = null, strong: CanvasGradient | null = null;
    let raf = 0, idle = 0, last = 0, t = START_SECONDS;

    const across = (alpha: number) => {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, `rgba(${violet}, 0)`);
      g.addColorStop(0.18, `rgba(${violet}, ${alpha})`);
      g.addColorStop(0.55, `rgba(${blue}, ${alpha})`);
      g.addColorStop(0.85, `rgba(${cyan}, ${alpha})`);
      g.addColorStop(1, `rgba(${cyan}, ${alpha * 0.25})`);
      return g;
    };
    const readTokens = () => {
      const css = getComputedStyle(root);
      const token = (name: string) => css.getPropertyValue(name).trim();
      violet = token('--river-a');
      blue = token('--river-b');
      cyan = token('--river-c');
      glint = token('--river-glint');
      dark = root.classList.contains('dark');
      thin = across(0.3);
      strong = across(0.55);
    };
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.floor(W * dpr);
      cv.height = Math.floor(H * dpr);
      cell = Math.max(MIN_CELL, Math.sqrt((W * H) / MAX_CELLS));
      nx = Math.ceil(W / cell) + 1;
      ny = Math.ceil(H / cell) + 1;
      field = new Float32Array(nx * ny);
      // Fewer bends on a narrow screen, so a phone gets a river, not a coil.
      stretch = Math.min(1.2, Math.max(0.45, W / H / 1.6));
    };

    const measureLand = () => {
      for (let i = 0; i < nx; i++) {
        const u = ((i * cell) / W) * stretch;
        const water = waterAt(u, t);
        for (let j = 0; j < ny; j++) {
          const v = (j * cell) / H;
          const away = Math.abs(v - water);
          const rough = Math.min(1, away * 6);
          field[j * nx + i] = away * 15
            + 1.25 * Math.sin(u * 9 + v * 5 + t * 0.16) * rough
            + 0.9 * Math.sin(v * 11 - u * 6 - t * 0.13) * rough;
        }
      }
    };

    const traceLand = () => {
      const minor = new Path2D(), major = new Path2D();
      for (let j = 0; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
          const a = field[j * nx + i], b = field[j * nx + i + 1];
          const d = field[(j + 1) * nx + i], c = field[(j + 1) * nx + i + 1];
          const top = Math.min(LEVELS, Math.max(a, b, c, d));
          const x = i * cell, y = j * cell;
          for (let level = Math.max(1, Math.ceil(Math.min(a, b, c, d))); level <= top; level++) {
            const path = level % 4 === 0 ? major : minor;
            // The line enters by one side of the cell and leaves by another.
            let open = false;
            const visit = (px: number, py: number) => {
              if (open) path.lineTo(px, py); else path.moveTo(px, py);
              open = !open;
            };
            if ((a < level) !== (b < level)) visit(x + (cell * (level - a)) / (b - a), y);
            if ((b < level) !== (c < level)) visit(x + cell, y + (cell * (level - b)) / (c - b));
            if ((d < level) !== (c < level)) visit(x + (cell * (level - d)) / (c - d), y + cell);
            if ((a < level) !== (d < level)) visit(x, y + (cell * (level - a)) / (d - a));
          }
        }
      }
      return { minor, major };
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      ctx.lineCap = 'round';

      measureLand();
      const { minor, major } = traceLand();
      ctx.lineWidth = 1;
      ctx.strokeStyle = thin!;
      ctx.stroke(minor);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = strong!;
      ctx.stroke(major);

      const water = new Path2D();
      for (let x = -20; x <= W + 20; x += 8) {
        const y = waterAt((x / W) * stretch, t) * H;
        if (x === -20) water.moveTo(x, y); else water.lineTo(x, y);
      }
      for (const [width, alpha] of [[34, 0.07], [18, 0.11], [8, 0.2], [2.4, 0.75]]) {
        ctx.lineWidth = width;
        ctx.strokeStyle = `rgba(${cyan}, ${alpha})`;
        ctx.stroke(water);
      }
      ctx.setLineDash([70, 260]);
      ctx.lineDashOffset = -t * 150;
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = `rgba(${glint}, 0.95)`;
      ctx.stroke(water);
      ctx.setLineDash([]);
    };

    const frame = (now: number) => {
      if (now - last > 30) {
        // Capped, so coming back to the tab resumes the river rather than
        // jumping it to where it would have been.
        t += Math.min(0.1, (now - last) / 1000);
        last = now;
        draw();
      }
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (idle) (window.cancelIdleCallback ?? window.clearTimeout)(idle);
      cancelAnimationFrame(raf);
      idle = raf = 0;
    };
    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const follow = () => { stop(); if (isMoving()) run(); };

    const fade = () => {
      const gone = Math.min(1, window.scrollY / Math.max(1, H * 0.8));
      cv.style.opacity = String(1 - (1 - FADED) * gone);
    };
    const onResize = () => { size(); readTokens(); fade(); draw(); };

    // One still frame at once, so the page is never without it; the movement
    // starts when the browser has a moment, after the headline and the hero
    // card have been painted and made interactive.
    onResize();
    if (isMoving()) {
      const start = () => { idle = 0; run(); };
      idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1200);
    }

    const unsubscribe = subscribeMotion(follow);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', fade, { passive: true });
    // The theme toggle flips `.dark` on <html>; the colours and the blend
    // mode both follow it.
    const themeWatch = new MutationObserver(() => { readTokens(); draw(); });
    themeWatch.observe(root, { attributes: true, attributeFilter: ['class'] });

    return () => {
      stop();
      unsubscribe();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', fade);
      themeWatch.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="hm-river" aria-hidden="true" />;
}
