'use client';
import { useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { TrackedLink } from '@/components/marketing/TrackedLink';
import { PillarIcon } from '@/components/marketing/PillarIcon';
import type { FocusId } from '@/lib/home/focus';

export interface ProblemCard {
  id: string;
  /** The owner's own sentence. */
  say: string;
  pillar: string;
  pillarId: FocusId;
  title: string;
  answer: string;
  step: { href: string; label: string };
  more: { href: string; label: string };
}

/**
 * "Start with what hurts": the visitor picks the sentence that sounds like
 * their week, and the card beside it says what BIS would do about it, which
 * pillar that is, and a first step that costs nothing.
 *
 * It is a tab list, because that is what it is: one of several panels shown
 * at a time, chosen from a list. Up and Down move along the list as well as
 * Left and Right, since the list is vertical on a wide screen. Every answer
 * is in the page's HTML (the unselected ones are `hidden`, not absent), so a
 * search engine and a reader without JavaScript still get all six.
 */
export function ProblemPicker({ items, label }: { items: ProblemCard[]; label: string }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const go = (i: number) => {
    const next = (i + items.length) % items.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(items.length - 1); }
  };

  return (
    <div className="hm-pick" data-problem-picker>
      <div className="hm-pick-list" role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKey}>
        {items.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`problem-tab-${x.id}`}
            aria-selected={i === active}
            aria-controls={`problem-panel-${x.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            <span aria-hidden="true">“</span>{x.say}<span aria-hidden="true">”</span>
          </button>
        ))}
      </div>
      {items.map((x, i) => (
        <div
          key={x.id}
          role="tabpanel"
          id={`problem-panel-${x.id}`}
          aria-labelledby={`problem-tab-${x.id}`}
          hidden={i !== active}
          className="hm-pick-card"
          data-problem={x.id}
        >
          <span className="hm-pick-pillar"><PillarIcon id={x.pillarId} /><span className="hm-k">{x.pillar}</span></span>
          <h3>{x.title}</h3>
          <p>{x.answer}</p>
          <div className="hm-pick-actions">
            <TrackedLink href={x.step.href} cta="problem" service={x.pillarId} className="hm-btn hm-btn-primary">{x.step.label}</TrackedLink>
            <Link href={x.more.href} className="hm-more">{x.more.label} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      ))}
    </div>
  );
}
