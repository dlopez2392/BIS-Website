import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { LayoutTemplate } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CallLink } from '@/components/layout/CallLink';
import { TalkToSofia } from '@/components/sofia/TalkToSofia';
import { pageMetadata } from '@/lib/seo/metadata';
import { resacaMedia, type WorkCase } from '@/lib/work';
import { workSections, workStatusCounts } from '@/lib/work-sections';
import { EXAMPLE_STATUSES, type WorkArea } from '@/lib/home/examples';
import type { FocusId } from '@/lib/home/focus';
import { AdFilm } from '@/components/work/AdFilm';
import { ThemedShot } from '@/components/work/ThemedShot';
import { ExampleCardItem } from '@/components/work/ExampleCard';
import { CTASection } from '@/components/ui/CTASection';
import { PageHeader } from '@/components/ui/PageHeader';
import { PILLAR_ICONS } from '@/components/marketing/PillarIcon';
import { PillarGlyph } from '@/components/marketing/PillarGlyph';
import { MotionControl } from '@/components/home/MotionControl';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'work' });
  return pageMetadata({ locale, path: '/work', title: t('metaTitle'), description: t('metaDescription') });
}

const isPillar = (area: WorkArea): area is FocusId => area !== 'build';

/** The area's mark: the moving glyph the home page and Services give a pillar,
 *  and a still one the same size for the area that is not a pillar. */
function AreaMark({ area }: { area: WorkArea }) {
  if (isPillar(area)) return <PillarGlyph id={area} />;
  return (
    <span aria-hidden="true" className="pillar-ic glyph">
      <LayoutTemplate style={{ strokeWidth: 1.65 }} />
    </span>
  );
}

/** The same mark, bare and small, for the row of jump links. */
function AreaGlyph({ area }: { area: WorkArea }) {
  const Icon = isPillar(area) ? PILLAR_ICONS[area] : LayoutTemplate;
  return <Icon aria-hidden="true" size={16} strokeWidth={1.9} className="text-link" />;
}

/**
 * /work, rebuilt 2026-12 around the four pillars. It used to be three long
 * cases, all of them the receptionist's story; a visitor who came for IT or
 * cybersecurity found nothing filed under either.
 *
 * Now: how to read the page (the four words every item carries, with how many
 * of each are here), then one section per area in the site's own order. A
 * section says honestly what there is to show. Where the answer is "a
 * concept", it says so, and points at the real thing a visitor can open.
 */
export default async function WorkPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'work' });
  const tEx = await getTranslations({ locale, namespace: 'home.examples' });
  const tNav = await getTranslations({ locale, namespace: 'nav' });

  const sections = workSections(locale);
  const counts = workStatusCounts(locale);
  const areaLabel = (area: WorkArea) => (isPillar(area) ? tNav(`pillars.${area}.title`) : tEx('build'));

  function renderCase(entry: WorkCase): ReactNode {
    const k = (key: string) => t(`cases.${entry.id}.${key}`);
    // The demo account's screens in the page's own language.
    const media = entry.id === 'resaca' ? resacaMedia(locale) : entry.media;
    const facts = t.raw(`cases.${entry.id}.facts`) as string[];
    const stack = t.raw(`cases.${entry.id}.stack`) as string[];

    return (
      <article id={entry.id} data-status={entry.status} className="wk-key mt-8 scroll-mt-24 overflow-hidden rounded-2xl border border-hairline bg-surface-alt">
        <header className="border-b border-hairline p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">{k('label')}</p>
            <span className="hm-stat"><i aria-hidden="true" />{tEx(`status.${entry.status}`)}</span>
          </div>
          <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{k('title')}</h3>
          <p className="mt-4 max-w-3xl text-ink-muted">{k('summary')}</p>
        </header>

        {media && (
          // The product, before the claims about it. Film on the left at
          // phone width, the screens on the right: one wide, then three
          // phone-sized. Stacks on a phone, film first. A case with no
          // film gives the screens the full width.
          <div data-work-media className={`grid gap-8 border-b border-hairline p-6 sm:p-10 ${media.video ? 'md:grid-cols-[16rem_1fr] md:items-start' : ''}`}>
            {media.video && (
              <AdFilm slot={media.video} label={k('videoLabel')} className="mx-auto w-full max-w-[16rem]" />
            )}
            {/* With a film beside it the screens keep a column of their own.
                Without one, the wide screen and the phone screens sit side
                by side on a desk, which is half the height of stacking them. */}
            <figure className={`m-0 mx-auto w-full ${media.video ? 'max-w-[34rem]' : ''}`}>
              <div className={media.video ? '' : 'grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:items-start'}>
                {media.desktop && (
                  <ThemedShot shot={media.desktop} alt={k(`galleryAlt.${media.desktop.id}`)}
                    sizes="(min-width: 64rem) 40rem, (min-width: 56rem) 32rem, 100vw" />
                )}
                {media.phones && (
                  <div className={`grid gap-3 ${media.video ? 'mt-4' : ''} ${media.phones.length === 2 ? 'mx-auto w-full max-w-md grid-cols-2' : 'grid-cols-3'}`}>
                    {media.phones.map((shot) => (
                      <ThemedShot key={shot.id} shot={shot} alt={k(`galleryAlt.${shot.id}`)}
                        sizes="(min-width: 56rem) 10rem, 33vw" />
                    ))}
                  </div>
                )}
              </div>
              <figcaption className="mt-3 text-xs text-ink-muted">{k('galleryCaption')}</figcaption>
            </figure>
          </div>
        )}

        <div className="p-6 sm:p-10">
          <h4 className="text-xs font-bold uppercase tracking-widest text-ink-muted">{k('factsHeading')}</h4>
          <ul className="mt-4 grid gap-x-10 gap-y-4 md:grid-cols-2">
            {facts.map((fact) => (
              <li key={fact} className="flex gap-3 text-ink-muted">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>

          {/* How it is built is for the reader who asks. Closed, it costs one
              line; open, it is the same text the page always carried. */}
          <details className="mt-8 border-t border-hairline pt-5" data-work-built>
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-link">{k('builtHeading')}</summary>
            <p className="mt-3 max-w-3xl text-ink-muted">{k('builtBody')}</p>
            <p className="mt-6 text-xs font-bold uppercase tracking-widest text-ink-muted">{k('stackHeading')}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {stack.map((item) => (
                <li key={item} className="rounded-full border border-hairline bg-surface px-3 py-1 text-sm text-ink-muted">
                  {item}
                </li>
              ))}
            </ul>
          </details>
        </div>

        {entry.cta === 'call' && (
          <div className="border-t border-hairline bg-primary/5 p-6 sm:p-10">
            <h4 className="text-xl font-bold text-ink">{k('tryHeading')}</h4>
            <p className="mt-2 text-ink-muted">{k('tryBody')}</p>
            <CallLink className="mt-6 inline-flex items-center gap-3 rounded-lg bg-primary px-6 py-3 text-xl font-extrabold text-on-primary" />
            <p className="mt-4 text-sm text-ink-muted">
              {k('tryNote')}{' '}
              <Link href="/privacy" className="text-link underline">
                {k('tryNoteLink')}
              </Link>
            </p>
            {/* The page argues she answers a real line; the number above
                proves it to anyone willing to dial. Most readers are not,
                so the same conversation is offered without one. */}
            <div className="mt-8 border-t border-hairline pt-8">
              <TalkToSofia placement="work" title={k('tryBrowserTitle')} blurb={k('tryBrowserBlurb')} />
            </div>
          </div>
        )}
        {entry.cta === 'tour' && (
          <div className="border-t border-hairline bg-primary/5 p-6 sm:p-10">
            <h4 className="text-xl font-bold text-ink">{k('tourHeading')}</h4>
            <p className="mt-2 text-ink-muted">{k('tourBody')}</p>
            <Link href="/platform" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-bold text-on-primary">
              {k('tourLink')}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
        {entry.cta === 'visit' && (
          <div className="border-t border-hairline bg-primary/5 p-6 sm:p-10">
            <h4 className="text-xl font-bold text-ink">{k('visitHeading')}</h4>
            <p className="mt-2 text-ink-muted">{k('visitBody')}</p>
            <a
              href={entry.href}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-bold text-on-primary"
            >
              {k('visitLink')}
              <span aria-hidden="true">↗</span>
              <span className="sr-only">({k('visitNewTab')})</span>
            </a>
          </div>
        )}
      </article>
    );
  }

  return (
    <main>
      <PageHeader art="headerWork" title={t('title')} intro={t('intro')} width="6xl">
        <div className="mt-6"><MotionControl /></div>
      </PageHeader>
      {/* `.hm` carries the variables the example cards are drawn with. */}
      <div className="hm mx-auto max-w-6xl px-6 pb-20">

        {/* The four words, defined once, with how many of each are below. */}
        <section aria-labelledby="work-legend" data-work-legend className="mt-10 rounded-2xl border border-hairline bg-surface-alt p-6 sm:p-8">
          <h2 id="work-legend" className="text-xs font-bold uppercase tracking-widest text-ink-muted">{t('legend.title')}</h2>
          <dl className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {EXAMPLE_STATUSES.map((status) => (
              <div key={status} className="wk-key" data-status={status}>
                <dt className="flex items-baseline justify-between gap-3">
                  <span className="hm-stat"><i aria-hidden="true" />{tEx(`status.${status}`)}</span>
                  <span className="text-xs text-ink-muted" data-status-count>{t('legend.count', { count: counts[status] })}</span>
                </dt>
                <dd className="mt-2 text-sm text-ink-muted">{t(`legend.${status}`)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <nav aria-label={t('jumpLabel')} className="mt-6" data-work-jump>
          <ul className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <li key={s.area}>
                <a href={`#${s.area}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hairline bg-surface-alt px-4 text-sm font-semibold text-ink hover:border-link motion-safe:transition-colors">
                  <AreaGlyph area={s.area} />
                  {areaLabel(s.area)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {sections.map((s) => {
          const a = (key: string) => t(`areas.${s.area}.${key}`);
          const cards = s.cards.map((x) => ({
            ...x,
            areaLabel: areaLabel(x.area),
            statusLabel: tEx(`status.${x.status}`),
            title: tEx(`items.${x.id}.title`), body: tEx(`items.${x.id}.body`),
            link: tEx(`items.${x.id}.link`), alt: tEx(`items.${x.id}.alt`),
            shots: x.shots?.map((shot) => ({ ...shot, alt: tEx(`items.${x.id}.shots.${shot.id}`) })),
          }));
          const study = s.entry ? renderCase(s.entry) : null;
          return (
            <section key={s.area} id={s.area} aria-labelledby={`work-${s.area}`} data-work-area={s.area} className="mt-16 scroll-mt-24 border-t border-hairline pt-12">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:gap-4">
                <AreaMark area={s.area} />
                <div className="min-w-0">
                  <p className="hm-k">{areaLabel(s.area)}</p>
                  <h2 id={`work-${s.area}`} className="mt-2 text-3xl font-extrabold tracking-tight text-ink">{a('title')}</h2>
                  <p className="mt-3 max-w-2xl text-ink-muted">{a('lead')}</p>
                </div>
              </div>

              {s.lead === 'case' && study}
              {cards.length > 0 && (
                // One or two cards stack on a phone. More than that is the
                // home gallery's case, and gets its row that swipes.
                <div className="mt-8">
                  <ul className="hm-work" data-layout={cards.length <= 2 ? 'stack' : undefined} data-count={cards.length} data-work-examples>
                    {cards.map((x) => (
                      <ExampleCardItem key={x.id} x={x} newTab={tEx('newTab')}
                        sizes={cards.length === 1 ? '(min-width: 760px) 30rem, 100vw' : undefined} />
                    ))}
                  </ul>
                </div>
              )}
              {s.lead === 'cards' && study}

              <ul aria-label={t('moreLabel')} className="mt-6 flex flex-wrap gap-x-8 gap-y-1" data-work-links>
                {[{ id: 'service', href: s.service, label: a('serviceLink') },
                  ...s.links.map((l) => ({ ...l, label: a(`links.${l.id}`) }))].map((l) => (
                  <li key={l.id}>
                    <Link href={l.href} className="hm-more">{l.label} <span aria-hidden="true">→</span></Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className="mt-16 rounded-xl border border-hairline bg-surface-alt p-8">
          <h2 className="text-2xl font-bold text-ink">{t('nextHeading')}</h2>
          <p className="mt-3 text-ink-muted">{t('nextBody')}</p>
        </section>
      </div>
      <CTASection title={t('ctaTitle')} body={t('ctaBody')} />
    </main>
  );
}
