import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import type { ExampleStatus, WorkArea } from '@/lib/home/examples';

export interface ExampleCard {
  id: string; area: WorkArea; areaLabel: string;
  status: ExampleStatus; statusLabel: string;
  title: string; body: string; link: string; alt: string;
  src: string; width: number; height: number; href: string; external?: boolean;
  shots?: { id: string; src: string; width: number; height: number; alt: string }[];
}

/**
 * One example, as a card a visitor can open: the picture, its area, what it
 * is (a dot and a word: live, client, demo or concept), a sentence and the
 * link. The same card on the home page's gallery and on /work, so an example
 * reads the same wherever it is met.
 *
 * One with `shots` is the feature: a whole row, its picture large and the
 * other screens under the words. On a phone it is a card like the rest.
 */
export function ExampleCardItem({
  x, newTab, sizes = '(min-width: 960px) 24rem, (min-width: 620px) 50vw, 100vw',
}: { x: ExampleCard; newTab: string; sizes?: string }) {
  const inner = (
    <>
      {x.link} <span aria-hidden="true">{x.external ? '↗' : '→'}</span>
      {x.external ? <span className="sr-only"> ({newTab})</span> : null}
    </>
  );
  const feature = Boolean(x.shots?.length);
  return (
    <li className="hm-ex" data-example={x.id} data-status={x.status} data-feature={feature || undefined}>
      <div className="hm-ex-img">
        <Image src={x.src} alt={x.alt} width={x.width} height={x.height} sizes={feature ? '(min-width: 960px) 46rem, 100vw' : sizes} />
      </div>
      <div className="hm-ex-body">
        <div className="hm-ex-meta">
          <span className="hm-k">{x.areaLabel}</span>
          <span className="hm-stat"><i aria-hidden="true" />{x.statusLabel}</span>
        </div>
        <h3>{x.title}</h3>
        <p>{x.body}</p>
        {x.external
          ? <a href={x.href} target="_blank" rel="noopener" className="hm-more">{inner}</a>
          : <Link href={x.href} className="hm-more">{inner}</Link>}
        {feature ? (
          <div className="hm-ex-shots">
            {x.shots!.map((s) => (
              <Image key={s.id} src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(min-width: 960px) 13rem, 50vw" />
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}
