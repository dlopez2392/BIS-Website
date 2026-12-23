import type { CSSProperties, ReactNode } from 'react';
import { ScenePlayer } from './ScenePlayer';

export type SceneKind = 'assistant' | 'ai' | 'it' | 'infra' | 'web' | 'calendar' | 'steps' | 'clock' | 'chat';

/**
 * A short looping 3D scene for one idea, drawn in CSS (see globals.css
 * "Service scenes"). The four pillars on /services each have one, so do
 * websites, and so do the plain pages that used to be type on a dark ground:
 *
 * - assistant: a voice comes in, and what was said goes out as written lines.
 *              AI Solutions.
 * - ai:        paperwork rides a line through a spinning gate and comes out
 *              done. Automation (the name predates the four pillars).
 * - it:        a rack feeds three screens, and each one checks in. IT services.
 * - infra:     a solid shield turns while a scan ring sweeps it and the
 *              devices it protects orbit beneath. Cybersecurity.
 * - web:       a site's layers lift apart and settle back into one page.
 * - calendar:  one open day on a month lights up and is taken. Contact.
 * - steps:     four steps light in order as a marker climbs them. How We Work.
 * - clock:     an hour is swept back off the dial. First Hour Back.
 * - chat:      a question, and its answer. FAQ.
 *
 * Built from the page's own violet and cyan rather than rendered as video, so
 * there is nothing to download and it is sharp at any size. Decorative: what
 * the section says, it says in text, so a scene is hidden from assistive
 * technology. It plays for everyone until the visitor presses Pause
 * animations (lib/home/motion.ts), and stops while off screen. A page that
 * carries one must carry the button: use `MotionControl`.
 */
export function ServiceScene({ kind, band = false }: { kind: SceneKind; band?: boolean }) {
  const Scene = SCENES[kind];
  return (
    <ScenePlayer kind={kind} band={band}>
      <div className="scene-floor" />
      <Scene />
    </ScenePlayer>
  );
}

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

function Check() {
  return <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
}

function AssistantScene() {
  return (
    <div className="scene-stage sc-as">
      {[0, 1, 2].map((i) => <span key={i} className="sc-as-ring" style={v({ '--i': i })} />)}
      <div className="sc-as-orb">
        {[10, 22, 34, 44, 30, 20, 12].map((h, i) => (
          <span key={i} className="sc-as-bar" style={v({ '--i': i, '--h': h })} />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="sc-as-card" style={v({ '--i': i })}>
          <span className="sc-as-dot" />
          <span className="sc-as-lines"><i /><i className="sc-as-short" /></span>
          <span className="sc-as-check"><Check /></span>
        </div>
      ))}
    </div>
  );
}

const DOCS = [0, 1, 2, 3, 4];

function AiScene() {
  return (
    <div className="scene-stage sc-ai">
      <div className="sc-ai-track" />
      <div className="sc-ai-gate">
        <span className="sc-ai-ring" />
        <span className="sc-ai-ring sc-ai-ring-inner" />
        <span className="sc-ai-core" />
      </div>
      {DOCS.map((i) => (
        <div key={i} className="sc-ai-doc" style={{ ['--i' as string]: i }}>
          <span className="sc-ai-line" />
          <span className="sc-ai-line" />
          <span className="sc-ai-line sc-ai-line-short" />
          <span className="sc-ai-check">
            <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
        </div>
      ))}
    </div>
  );
}

const SHIELD = 'M50 4 L90 18 V50 C90 76 72 92 50 100 C28 92 10 76 10 50 V18 Z';
const LAYERS = Array.from({ length: 9 }, (_, i) => i);
const DEVICES = [0, 1, 2, 3, 4, 5];

function InfraScene() {
  return (
    <div className="scene-stage sc-infra">
      <div className="sc-infra-orbit">
        {DEVICES.map((i) => (
          <span key={i} className="sc-infra-device" style={{ ['--i' as string]: i }} />
        ))}
      </div>
      <div className="sc-infra-shield">
        <span className="sc-infra-glow" />
        {LAYERS.map((i) => (
          <svg key={i} viewBox="0 0 100 104" className="sc-infra-layer" style={{ ['--i' as string]: i }}>
            <path d={SHIELD} />
          </svg>
        ))}
        <svg viewBox="0 0 100 104" className="sc-infra-face">
          <defs>
            <linearGradient id="sc-infra-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgb(124 58 237)" />
              <stop offset="1" stopColor="rgb(34 211 238)" />
            </linearGradient>
          </defs>
          <path d={SHIELD} fill="url(#sc-infra-g)" />
          <path d={SHIELD} className="sc-infra-rim" />
          <rect x="37" y="48" width="26" height="22" rx="4" className="sc-infra-lock" />
          <path d="M42 48 V40 a8 8 0 0 1 16 0 V48" className="sc-infra-shackle" />
        </svg>
      </div>
      <div className="sc-infra-scan" />
    </div>
  );
}

function WebScene() {
  return (
    <div className="scene-stage sc-web">
      <div className="sc-web-stack">
        <div className="sc-web-layer sc-web-frame" style={{ ['--z' as string]: 0 }}>
          <span className="sc-web-bar"><i /><i /><i /></span>
        </div>
        <div className="sc-web-layer sc-web-hero" style={{ ['--z' as string]: 1 }} />
        <div className="sc-web-layer sc-web-text" style={{ ['--z' as string]: 2 }}>
          <span /><span /><span className="sc-web-short" />
        </div>
        <div className="sc-web-layer sc-web-cards" style={{ ['--z' as string]: 3 }}>
          <span /><span /><span />
        </div>
        <div className="sc-web-layer sc-web-cta" style={{ ['--z' as string]: 4 }}>
          <span className="sc-web-button" />
        </div>
      </div>
    </div>
  );
}

/** A rack on the floor and three screens it looks after. */
function ItScene() {
  return (
    <div className="scene-stage sc-it">
      <span className="sc-it-floor" />
      {[0, 1, 2].map((i) => (
        <span key={i} className="sc-it-wire" style={v({ '--i': i })}><i /></span>
      ))}
      <div className="in-box sc-it-rack" style={v({ '--w': 46, '--d': 46, '--h': 104 })}>
        <i className="bx-top" /><i className="bx-n" /><i className="bx-w" />
        <i className="bx-s">{[0, 1, 2, 3, 4].map((r) => <b key={r} style={v({ '--i': r })} />)}</i>
        <i className="bx-e">{[0, 1, 2, 3, 4].map((r) => <b key={r} style={v({ '--i': r + 2 })} />)}</i>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="sc-it-seat" style={v({ '--i': i })}>
          <div className="sc-it-screen">
            <span className="sc-it-line" /><span className="sc-it-line sc-it-line-short" />
            <span className="sc-it-ok"><Check /></span>
          </div>
          <span className="sc-it-stand" />
        </div>
      ))}
    </div>
  );
}

const DAYS = Array.from({ length: 28 }, (_, i) => i);
/** Days already spoken for: the open one has to look open. */
const TAKEN = new Set([1, 4, 5, 9, 10, 13, 15, 19, 20, 22, 27]);
const PICK = 17;

function CalendarScene() {
  return (
    <div className="scene-stage sc-cal">
      <div className="sc-cal-page">
        <span className="sc-cal-back" />
        <span className="sc-cal-head"><i /><i /></span>
        <div className="sc-cal-days">
          {DAYS.map((d) => (
            <span key={d} className={d === PICK ? 'sc-cal-pick' : TAKEN.has(d) ? 'sc-cal-taken' : undefined}>
              {d === PICK && <Check />}
            </span>
          ))}
        </div>
        <span className="sc-cal-ripple" />
      </div>
    </div>
  );
}

function StepsScene() {
  return (
    <div className="scene-stage sc-st">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="in-box sc-st-block" style={v({ '--w': 50, '--d': 62, '--h': 24 + i * 24, '--i': i })}>
          <i className="bx-top"><b /></i><i className="bx-n" /><i className="bx-s" /><i className="bx-e" /><i className="bx-w" />
        </div>
      ))}
      <span className="sc-st-ball" />
    </div>
  );
}

function ClockScene() {
  return (
    <div className="scene-stage sc-ck">
      <div className="sc-ck-dial">
        {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="sc-ck-depth" style={v({ '--i': i })} />)}
        <span className="sc-ck-face" />
        <span className="sc-ck-hour" />
        {Array.from({ length: 12 }, (_, i) => <span key={i} className="sc-ck-tick" style={v({ '--i': i })} />)}
        <span className="sc-ck-hand sc-ck-hand-h" />
        <span className="sc-ck-hand sc-ck-hand-m" />
        <span className="sc-ck-pin" />
      </div>
    </div>
  );
}

function ChatScene() {
  return (
    <div className="scene-stage sc-ch">
      <div className="sc-ch-q"><b>?</b><span><i /><i className="sc-ch-short" /></span></div>
      <div className="sc-ch-a"><span><i /><i /><i className="sc-ch-short" /></span><b><Check /></b></div>
    </div>
  );
}

const SCENES: Record<SceneKind, () => ReactNode> = {
  assistant: AssistantScene, ai: AiScene, it: ItScene, infra: InfraScene, web: WebScene,
  calendar: CalendarScene, steps: StepsScene, clock: ClockScene, chat: ChatScene,
};
