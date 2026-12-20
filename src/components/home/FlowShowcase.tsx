'use client';
import { useState } from 'react';

export interface Flow {
  id: string;
  tab: string;
  before: string[];
  after: string[];
}

/**
 * What automation looks like on a normal day: one job, told twice. The left
 * column is the job by hand and the right is the same job automated, step
 * for step, so the reader compares line against line instead of reading a
 * claim about hours saved.
 *
 * The switcher is a group of toggle buttons, as the work gallery's filter
 * is: the three flows are peers, and all of them stay in the HTML.
 */
export function FlowShowcase({ flows, labels }: {
  flows: Flow[];
  labels: { pick: string; before: string; after: string };
}) {
  const [active, setActive] = useState(flows[0].id);

  return (
    <div className="hm-flow" data-flow-showcase>
      <div className="hm-filter" role="group" aria-label={labels.pick}>
        {flows.map((f) => (
          <button key={f.id} type="button" aria-pressed={f.id === active} onClick={() => setActive(f.id)}>{f.tab}</button>
        ))}
      </div>
      {flows.map((f) => (
        <div key={f.id} className="hm-flow-pair" hidden={f.id !== active} data-flow={f.id}>
          <section className="hm-flow-col" data-side="before" aria-label={`${f.tab}: ${labels.before}`}>
            <p className="hm-k">{labels.before}</p>
            <ol>{f.before.map((step) => <li key={step}>{step}</li>)}</ol>
          </section>
          <section className="hm-flow-col" data-side="after" aria-label={`${f.tab}: ${labels.after}`}>
            <p className="hm-k">{labels.after}</p>
            <ol>{f.after.map((step) => <li key={step}>{step}</li>)}</ol>
          </section>
        </div>
      ))}
    </div>
  );
}
