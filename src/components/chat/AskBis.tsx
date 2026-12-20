'use client';
import {
  useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { useTheme } from 'next-themes';
import { X } from 'lucide-react';
import { track } from '@vercel/analytics';
import { TalkToSofia } from '@/components/sofia/TalkToSofia';
import { CONCIERGE_REFRESH_MS, PLATFORM_ORIGIN, askMessage, conciergeUrl, isConciergeClose, type Locale } from '@/lib/platform';

type Tab = 'type' | 'talk';

const noSubscribe = () => () => {};

/** What counts as a visitor being there. Any one of them loads the chat. */
const ARM_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'] as const;
/** With none of them, the chat loads anyway after this long. */
export const ARM_AFTER_MS = 6000;

// Remembered for the life of the page, not of the component: switching
// language remounts the panel, and a visitor who has already moved a pointer
// should not wait for the chat a second time.
let visitorSeen = false;
/** For tests only: a fresh page has seen nobody. */
export function forgetVisitor() { visitorSeen = false; }

/**
 * "Ask BIS": one launcher for both ways of asking — typing to the website
 * assistant, or talking to Sofía.
 *
 * Replaces the platform loader's bubble ON THIS SITE ONLY. The conversation
 * still lives entirely on the platform: the Type tab is the same `/c/<id>`
 * chat page `embed.js` frames for every client, answering from the BIS
 * account's receptionist profile and filing leads into its CRM. What this
 * component owns is the chrome, so the launcher can be the site's own and the
 * panel can hold Sofía beside the chat.
 *
 * It keeps every promise the loader makes, because those promises are why the
 * chat works:
 *  - the frame PRELOADS, hidden, at the first sign of a visitor once the
 *    theme is known (see `armed`), so the chat page's render token is old
 *    enough to accept a first message the moment a fast visitor types one;
 *  - a frame older than 25 minutes is reloaded before the panel opens, ahead
 *    of the token's 30-minute expiry;
 *  - `bis-concierge-close` from the frame closes the panel, accepted only
 *    from that frame's window AND the platform's origin;
 *  - utm_*, click ids, the page and its referrer ride on the frame's url.
 *
 * `NEXT_PUBLIC_AI_ENABLED` stays the kill switch it always was: unset, the
 * site renders no assistant at all.
 */
export function AskBis() {
  if (process.env.NEXT_PUBLIC_AI_ENABLED !== 'true') return null;
  return <AskBisPanel />;
}

function AskBisPanel() {
  const locale = useLocale() as Locale;
  const t = useTranslations('chat');
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === 'light' || resolvedTheme === 'dark' ? resolvedTheme : null;

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('type');
  const [compact, setCompact] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  // Which frame has finished loading, as `${frameKey}:${src}`: a question
  // posted before the chat page is listening is lost, so the suggestions wait.
  const [loaded, setLoaded] = useState<string | null>(null);
  // The part of the page being read decides which questions are suggested;
  // once one is sent the row steps aside for the conversation.
  const [section, setSection] = useState('top');
  const [asked, setAsked] = useState(false);
  const mountedAt = useRef(0);

  const launcher = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const tabType = useRef<HTMLButtonElement>(null);
  const tabTalk = useRef<HTMLButtonElement>(null);
  const ids = useId();
  const titleId = `${ids}-title`, typeId = `${ids}-type`, talkId = `${ids}-talk`;

  // Built in the browser only — the host url and referrer exist only there,
  // and the server never renders the frame, so hydration has nothing to
  // disagree about. Rebuilt when the language or the theme changes, because
  // both are baked into the chat page at load.
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  const src = useMemo(
    () => (inBrowser && theme
      ? conciergeUrl({ locale, theme, hostHref: window.location.href, referrer: document.referrer })
      : null),
    [inBrowser, locale, theme],
  );
  // The frame waits for the first sign of a visitor (a pointer, a key, a
  // scroll, a touch), or for ARM_AFTER_MS with none. It used to load with
  // the page, and was 17 requests and about 260KB on every view, competing
  // with the page's own first paint for a panel most visitors never open.
  // It is still a preload: the chat needs two seconds between loading and a
  // first message, and nobody opens the panel and types one faster than
  // that after first moving a pointer. Opening the panel arms it at once.
  const [armed, setArmed] = useState(() => visitorSeen);
  useEffect(() => {
    if (armed) { visitorSeen = true; return; }
    const arm = () => setArmed(true);
    for (const type of ARM_EVENTS) window.addEventListener(type, arm, { once: true, passive: true });
    const id = window.setTimeout(arm, ARM_AFTER_MS);
    return () => {
      for (const type of ARM_EVENTS) window.removeEventListener(type, arm);
      window.clearTimeout(id);
    };
  }, [armed]);
  const frameSrc = armed ? src : null;
  useEffect(() => { if (frameSrc) mountedAt.current = Date.now(); }, [frameSrc]);

  const close = useCallback(() => {
    setOpen(false);
    launcher.current?.focus();
  }, []);

  const show = useCallback(() => {
    setArmed(true);
    if (frameSrc && Date.now() - mountedAt.current > CONCIERGE_REFRESH_MS) {
      setFrameKey((k) => k + 1);
      mountedAt.current = Date.now();
    }
    setOpen(true);
    // Measured so Phase 2's changes can be judged against a baseline: how
    // often the assistant is opened at all, and from which part of the page.
    track('ask_open', { section });
  }, [frameSrc, section]);

  // Focus follows the visitor: into the chat so they can type, or onto the
  // Talk tab so the start button is one Tab away.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      if (tab === 'type') (frame.current ?? tabType.current)?.focus();
      else tabTalk.current?.focus();
    }, 30);
    return () => window.clearTimeout(id);
    // Only on opening — switching tabs keeps focus on the tab itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!frame.current || event.source !== frame.current.contentWindow) return;
      if (event.origin !== PLATFORM_ORIGIN) return;
      if (isConciergeClose(event.data)) close();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [close]);

  // Over the home page's hero on a phone, the launcher shrinks to its orb so
  // it does not sit on the headline. Re-run on every navigation: this lives
  // in the layout, which persists, so a visitor who arrives on another page
  // and then taps the logo meets a hero that did not exist at mount.
  const pathname = usePathname();
  useEffect(() => {
    const hero = document.getElementById('hero');
    if (!hero || typeof IntersectionObserver === 'undefined') return;
    // "Over the hero" is measured where the launcher sits: the lower half of
    // the screen. A share of the hero's own height (it was 35%) stopped
    // working the day the hero grew taller than two phone screens, because
    // that share could no longer be on screen at once.
    const io = new IntersectionObserver(([en]) => {
      setCompact(en.isIntersecting && window.innerWidth < 760);
    }, { threshold: 0, rootMargin: '-50% 0px 0px 0px' });
    io.observe(hero);
    return () => { io.disconnect(); setCompact(false); };
  }, [pathname]);

  // The section in the middle of the screen, from the page's own
  // `data-ask-section` markers (the home page has them; any other page keeps
  // the general questions). Re-observed on every navigation for the same
  // reason as the hero above.
  useEffect(() => {
    const marked = document.querySelectorAll<HTMLElement>('[data-ask-section]');
    if (!marked.length || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) setSection(en.target.getAttribute('data-ask-section') ?? 'top');
      }
    }, { rootMargin: '-45% 0px -45% 0px' });
    marked.forEach((el) => io.observe(el));
    return () => { io.disconnect(); setSection('top'); };
  }, [pathname]);

  const chipsKey = `chips.${section}`;
  const chips: string[] = t.has(chipsKey) ? (t.raw(chipsKey) as string[]) : (t.raw('chips.top') as string[]);
  const frameId = `${frameKey}:${src}`;
  const ask = (text: string) => {
    frame.current?.contentWindow?.postMessage(askMessage(text), PLATFORM_ORIGIN);
    track('ask_suggestion', { section });
    setAsked(true);
    frame.current?.focus();
  };

  const select = (next: Tab) => setTab(next);
  const onTabKey = (e: ReactKeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next: Tab = tab === 'type' ? 'talk' : 'type';
    select(next);
    (next === 'type' ? tabType : tabTalk).current?.focus();
  };

  return (
    <div className="ask" data-ask-root>
      <button
        ref={launcher}
        type="button"
        className="ask-launch"
        aria-expanded={open}
        aria-controls={`${ids}-panel`}
        data-compact={String(compact)}
        onClick={show}
      >
        <span className="ask-orb" aria-hidden="true" />
        <span className={compact ? 'ask-word sr-only' : 'ask-word'}>{t('ask')}</span>
      </button>

      <section
        id={`${ids}-panel`}
        className="ask-panel"
        role="dialog"
        aria-labelledby={titleId}
        hidden={!open}
      >
        <header className="ask-head">
          <span className="ask-orb" aria-hidden="true" />
          <div>
            <h2 id={titleId}>{t('ask')}</h2>
            <p>{t('askSub')}</p>
          </div>
          <button type="button" className="ask-x" aria-label={t('close')} onClick={close}>
            <X aria-hidden className="size-4" />
          </button>
        </header>

        <div className="ask-tabs" role="tablist" aria-label={t('tabsLabel')}>
          <button
            ref={tabType} type="button" role="tab" id={`${typeId}-tab`}
            aria-selected={tab === 'type'} aria-controls={typeId} tabIndex={tab === 'type' ? 0 : -1}
            onClick={() => select('type')} onKeyDown={onTabKey}
          >
            {t('tabType')}
          </button>
          <button
            ref={tabTalk} type="button" role="tab" id={`${talkId}-tab`}
            aria-selected={tab === 'talk'} aria-controls={talkId} tabIndex={tab === 'talk' ? 0 : -1}
            onClick={() => select('talk')} onKeyDown={onTabKey}
          >
            {t('tabTalk')}
          </button>
        </div>

        <div id={typeId} className="ask-pane ask-type" role="tabpanel" aria-labelledby={`${typeId}-tab`} hidden={tab !== 'type'}>
          {!asked && frameSrc && loaded === frameId ? (
            <div className="ask-chips" role="group" aria-label={t('chipsLabel')} data-ask-chips={section}>
              {chips.map((q) => (
                <button key={q} type="button" onClick={() => ask(q)}>{q}</button>
              ))}
            </div>
          ) : null}
          {frameSrc ? (
            <iframe
              key={frameKey}
              ref={frame}
              id="bis-concierge-frame"
              src={frameSrc}
              title={t('frameTitle')}
              onLoad={() => setLoaded(frameId)}
            />
          ) : null}
        </div>

        <div id={talkId} className="ask-pane ask-talk" role="tabpanel" aria-labelledby={`${talkId}-tab`} hidden={tab !== 'talk'}>
          <p>{t('talkBlurb')}</p>
          {/* Mounted only while this tab is showing in an open panel: closing
              the panel or switching to Type ends a live conversation rather
              than leaving her voice playing with no visible way to stop it. */}
          {open && tab === 'talk' ? <TalkToSofia placement="ask" bare /> : null}
        </div>
      </section>
    </div>
  );
}
