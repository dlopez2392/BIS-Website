'use client';
import { useState } from 'react';
import type { WorkArea } from '@/lib/home/examples';
import { ExampleCardItem, type ExampleCard } from '@/components/work/ExampleCard';

export type { ExampleCard };

/**
 * The work, as cards a visitor can open, with a filter by area.
 *
 * Every card says what it is with a dot and a word (live, client, demo or
 * concept): a concept drawn with sample data sits beside a client's live
 * site, and the reader must never have to guess which is which. The line
 * under the cards says how a concept's picture was made.
 *
 * Unfiltered, it shows its first eight cards and a button for the rest: the
 * whole set was a third of the page on a phone. On a phone the cards sit in one
 * row that swipes sideways (see `.hm-work` in globals.css).
 */
export function WorkExamples({ items, areas, labels, initial }: {
  items: ExampleCard[];
  areas: { id: WorkArea; label: string }[];
  labels: { filter: string; all: string; newTab: string; conceptNote: string; showAll: string };
  /** How many cards show before "Show all". The first few are chosen to cover every pillar. */
  initial: number;
}) {
  const [area, setArea] = useState<WorkArea | 'all'>('all');
  const [expanded, setExpanded] = useState(false);
  const matching = area === 'all' ? items : items.filter((x) => x.area === area);
  // A filter is already a narrowing, so it shows everything it matches; only
  // the unfiltered gallery is cut to the features and two rows.
  const collapsed = area === 'all' && !expanded && matching.length > initial;
  const shown = collapsed ? matching.slice(0, initial) : matching;

  return (
    <>
      <div className="hm-filter" role="group" aria-label={labels.filter}>
        <button type="button" aria-pressed={area === 'all'} onClick={() => setArea('all')}>{labels.all}</button>
        {areas.map((a) => (
          <button key={a.id} type="button" aria-pressed={area === a.id} onClick={() => setArea(a.id)}>{a.label}</button>
        ))}
      </div>
      <ul className="hm-work" data-work-examples>
        {shown.map((x) => <ExampleCardItem key={x.id} x={x} newTab={labels.newTab} />)}
      </ul>
      {collapsed ? (
        <p className="hm-work-all">
          <button type="button" className="hm-btn hm-btn-ghost" onClick={() => setExpanded(true)} data-show-all>
            {labels.showAll}
          </button>
        </p>
      ) : null}
      {shown.some((x) => x.status === 'concept') ? <p className="hm-work-note" data-concept-note>{labels.conceptNote}</p> : null}
    </>
  );
}
