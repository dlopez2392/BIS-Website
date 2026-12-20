'use client';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export interface ExplorerGroup { id: string; heading: string; items: string[] }
export interface ExplorerFamily {
  id: string; title: string; blurb: string;
  link: { href: string; label: string };
  groups: ExplorerGroup[];
}

const CHIP = 'rounded-full border border-hairline bg-surface-alt px-3 py-1.5 text-sm text-ink-muted';

/**
 * The capabilities list as something a visitor can use: type a product name
 * and see whether it is here, or open one of three families and read its
 * groups.
 *
 * Every name is in the page's HTML whether or not it is on screen (a closed
 * `<details>` and an unmatched group are hidden, not absent), so the page
 * still says to a search engine what it said as one long column.
 *
 * The count under the box is a live region, so a screen reader hears "3 of
 * 148 tools" as the list narrows instead of silence.
 */
export function CapabilityExplorer({ families, labels }: {
  families: ExplorerFamily[];
  labels: { search: string; placeholder: string; clear: string; idle: string; none: string; noneLink: string;
    /** With `{shown}` where the number of matches goes; a function cannot cross from the server page. */
    count: string };
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!q) return [];
    return families.flatMap((f) => f.groups)
      .map((g) => ({ ...g, items: g.items.filter((item) => item.toLowerCase().includes(q) || g.heading.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  }, [families, q]);
  const shown = matches.reduce((n, g) => n + g.items.length, 0);

  return (
    <div data-capability-explorer>
      <div className="mt-8 max-w-xl">
        <label htmlFor="capability-search" className="text-sm font-bold text-ink">{labels.search}</label>
        <div className="relative mt-2">
          <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            id="capability-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.placeholder}
            autoComplete="off"
            className="h-12 w-full rounded-lg border border-hairline bg-surface-alt pl-11 pr-4 text-base text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
          />
        </div>
        <p className="mt-2 text-sm text-ink-muted" role="status" aria-live="polite" data-capability-count>
          {q ? labels.count.replace('{shown}', String(shown)) : labels.idle}
        </p>
      </div>

      {q ? (
        <div className="mt-8" data-capability-results>
          {matches.length === 0 ? (
            <p className="max-w-xl text-ink-muted">
              {labels.none}{' '}
              <Link href="/contact" className="font-semibold text-link hover:underline">{labels.noneLink} <span aria-hidden="true">→</span></Link>
            </p>
          ) : matches.map((g) => (
            <section key={g.id} className="mt-6 first:mt-0">
              <h2 className="text-lg font-bold text-ink">{g.heading}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {g.items.map((item) => <li key={item} className={CHIP}>{item}</li>)}
              </ul>
            </section>
          ))}
          <p className="mt-8">
            <button type="button" onClick={() => setQuery('')} className="inline-flex min-h-11 items-center font-semibold text-link hover:underline">{labels.clear}</button>
          </p>
        </div>
      ) : null}

      {/* Hidden while searching, never removed: the names stay in the HTML. */}
      <div hidden={Boolean(q)}>
        {families.map((f) => (
          <section key={f.id} id={f.id} aria-labelledby={`${f.id}-h`} className="mt-14 scroll-mt-24 border-t border-hairline pt-10" data-capability-family={f.id}>
            <h2 id={`${f.id}-h`} className="text-2xl font-extrabold tracking-tight text-ink">{f.title}</h2>
            <p className="mt-2 max-w-2xl text-ink-muted">{f.blurb}</p>
            <p className="mt-2">
              <Link href={f.link.href} className="inline-flex min-h-11 items-center font-semibold text-link hover:underline">{f.link.label} <span aria-hidden="true" className="ml-1">→</span></Link>
            </p>
            <div className="mt-4 divide-y divide-hairline border-y border-hairline">
              {f.groups.map((g) => (
                <details key={g.id} id={g.id} className="group/cap scroll-mt-24">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2 font-semibold text-ink marker:content-none hover:text-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link [&::-webkit-details-marker]:hidden">
                    <span>{g.heading}</span>
                    <span className="flex items-center gap-3 text-sm font-normal text-ink-muted">
                      <span className="tabular-nums">{g.items.length}</span>
                      <span aria-hidden="true" className="text-lg group-open/cap:rotate-45 motion-safe:transition">+</span>
                    </span>
                  </summary>
                  <ul className="flex flex-wrap gap-2 pb-5 pt-1">
                    {g.items.map((item) => <li key={item} className={CHIP}>{item}</li>)}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
