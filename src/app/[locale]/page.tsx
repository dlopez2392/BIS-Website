import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { FounderPortrait } from '@/components/marketing/FounderPortrait';
import { InlineBooking } from '@/components/platform/InlineBooking';
import { MotionControl } from '@/components/home/MotionControl';
import { RiverBackground } from '@/components/home/RiverBackground';
import { FocusPanel, type StillPanel } from '@/components/home/FocusPanel';
import { WorkExamples } from '@/components/home/WorkExamples';
import { ProblemPicker } from '@/components/home/ProblemPicker';
import { PillarGlyph } from '@/components/marketing/PillarGlyph';
import { TrackedLink } from '@/components/marketing/TrackedLink';
import { BookOpen, Calculator, ListChecks, ShieldCheck } from 'lucide-react';
import { FlowShowcase } from '@/components/home/FlowShowcase';
import { SofiaSection } from '@/components/home/SofiaSection';
import { Twin } from '@/components/home/Twin';
import { hasPhoto } from '@/lib/photos';
import { business } from '@/lib/seo/business';
import { formatUsPhone, telHref } from '@/lib/phone';
import { pageMetadata } from '@/lib/seo/metadata';
import { listPosts, formatDate } from '@/lib/insights';
import { FOCUS_IDS, FOCUS_LINKS, STILL_FOCUS_IDS, type FocusId, type StillFocusId } from '@/lib/home/focus';
import { GALLERY_INITIAL, HOME_FEATURES, workExamples, WORK_AREAS } from '@/lib/home/examples';
import { PROBLEMS } from '@/lib/home/problems';
import { FLOW_IDS } from '@/lib/home/flows';
import { FREE_TOOLS } from '@/lib/home/tools';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/', title: t('title'), description: t('homeDescription'), absoluteTitle: true });
}

/**
 * The home page, rebuilt 2026-12 around the four pillars (AI, automation, IT
 * and cybersecurity; see lib/home/focus.ts). It runs in the order a visitor
 * decides in: what BIS is (hero), their own problem and what we would do
 * about it (start), the four pillars, what automation looks like on a normal
 * day, the free tools, work that can be opened, proof that we run on what we
 * sell (Sofía, live), who is behind it, and the booking.
 *
 * It replaced a longer page whose lower half was four sections about the
 * receptionist and the platform. Sofía is still here, as the proof; the
 * platform and Prism are cards in the work gallery; and the missed-calls
 * estimate lives on as the hours calculator the tools row links to.
 *
 * Each section's headline has a twin in the other language (see `Twin`). The
 * hero's `id="hero"` is also what the Ask BIS launcher watches to shrink to
 * its orb over the headline on a phone, and each section's
 * `data-ask-section` picks the questions Ask BIS suggests while it is being
 * read (the keys are `chat.chips.*`).
 */
/** One mark per free tool, in the same tile the pillars use. */
const TOOL_ICONS = {
  security: <ShieldCheck size={18} strokeWidth={1.9} />,
  hours: <Calculator size={18} strokeWidth={1.9} />,
  aiChecklist: <ListChecks size={18} strokeWidth={1.9} />,
  cyberGuide: <BookOpen size={18} strokeWidth={1.9} />,
} as const;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const other = locale === 'en' ? 'es' : 'en';
  const t = await getTranslations('home');
  const tx = await getTranslations({ locale: other, namespace: 'home' });
  const cc = await getTranslations('contact');
  const it = await getTranslations({ locale, namespace: 'insights' });
  const latest = (await listPosts(locale as 'en' | 'es')).slice(0, 3);
  const phone = formatUsPhone(business.phone);
  const tel = telHref(business.phone);
  const withPhoto = hasPhoto('founder');
  const examples = workExamples(locale);
  const areaLabel = (area: (typeof WORK_AREAS)[number]) => (area === 'build' ? t('examples.build') : t(`focus.${area}.title`));

  const focusTabs = Object.fromEntries(
    FOCUS_IDS.map((id) => [id, { tab: t(`focus.${id}.tab`), title: t(`focus.${id}.title`) }]),
  ) as Record<FocusId, { tab: string; title: string }>;
  const focusPanels = Object.fromEntries(STILL_FOCUS_IDS.map((id) => [id, {
    head: t(`focus.${id}.head`), meta: t(`focus.${id}.meta`), status: t(`focus.${id}.status`),
    lines: t.raw(`focus.${id}.lines`) as string[],
    recTitle: t(`focus.${id}.recTitle`),
    record: t.raw(`focus.${id}.record`) as { k: string; v: string }[],
    stripK: t(`focus.${id}.stripK`), strip: t(`focus.${id}.strip`),
    cta: t(`focus.${id}.link`), href: FOCUS_LINKS[id],
  }])) as Record<StillFocusId, StillPanel>;

  return (
    <main className="hm">
      <RiverBackground />

      <section id="hero" data-ask-section="top" className="hm-hero">
        <div className="hm-wrap">
          <div className="hm-stack">
            <div>
              <h1 className="hm-display">{t('heroTitle')}</h1>
              <Twin text={tx('heroTitle')} locale={locale} size="display" />
            </div>
            <p className="hm-lede">{t('heroBody')}</p>
            <div className="hm-ctas">
              <TrackedLink href="/contact" cta="hero" className="hm-btn hm-btn-primary">{t('heroCta2')}</TrackedLink>
              <a href="#talk-to-sofia" className="hm-btn hm-btn-ghost">{t('heroTalk')}</a>
            </div>
            <p className="hm-status">
              <span className="hm-dot" aria-hidden="true" />
              <span>{t('statusLine', { phone })}</span>
            </p>
            <MotionControl />
          </div>
          <FocusPanel
            strings={{
              tabsLabel: t('focus.tabsLabel'), owner: t('focus.owner'), us: t('focus.us'), note: t('focus.note'),
              tabs: focusTabs,
              panels: focusPanels,
              call: {
                label: t('call.label'), business: t('call.business'), live: t('call.live'), ended: t('call.ended'),
                meta: t('call.meta'), crmTitle: t('call.crmTitle'), crmContact: t('call.crmContact'),
                crmNeed: t('call.crmNeed'), crmLang: t('call.crmLang'), crmOutcome: t('call.crmOutcome'),
                crmBooked: t('call.crmBooked'), need: t('call.need'), langEs: t('call.langEs'), langEn: t('call.langEn'),
                mondayK: t('call.mondayK'), mondayCalls: t('call.mondayCalls'), mondayDelta: t('call.mondayDelta'),
                note: t('call.note'), replay: t('call.replay'), langLabel: t('call.langLabel'), caller: t('call.caller'),
              },
            }}
          />
        </div>
      </section>

      <section className="hm-proof" aria-label={t('proofLabel')}>
        <div className="hm-wrap">
          <ul>
            <li><span className="hm-dot" aria-hidden="true" /><span>{t('proof1')}</span></li>
            <li><strong>EN / ES</strong><span>{t('proof2')}</span></li>
            <li><strong>Harlingen, TX</strong><span>{t('proof3')}</span></li>
          </ul>
        </div>
      </section>

      {/* Their problem before our service list: an owner knows what hurts,
          not which of the four it is called. */}
      <section id="start" data-ask-section="services" className="hm-sec">
        <div className="hm-wrap">
          <div className="hm-head">
            <div>
              <h2 className="hm-h2">{t('start.title')}</h2>
              <Twin text={tx('start.title')} locale={locale} size="h2" hash="start" />
            </div>
            <p className="hm-lede">{t('start.intro')}</p>
          </div>
          <ProblemPicker
            label={t('start.label')}
            items={PROBLEMS.map((x) => ({
              id: x.id,
              say: t(`start.items.${x.id}.say`),
              pillar: t(`focus.${x.pillar}.title`),
              pillarId: x.pillar,
              title: t(`start.items.${x.id}.title`),
              answer: t(`start.items.${x.id}.answer`),
              step: { href: x.step, label: t(`start.items.${x.id}.step`) },
              more: { href: FOCUS_LINKS[x.pillar], label: t(`focus.${x.pillar}.link`) },
            }))}
          />
        </div>
      </section>

      <section id="services" data-ask-section="services" className="hm-sec">
        <div className="hm-wrap">
          <div className="hm-head">
            <div>
              <h2 className="hm-h2">{t('focus.title')}</h2>
              <Twin text={tx('focus.title')} locale={locale} size="h2" hash="services" />
            </div>
            <p className="hm-lede">{t('focus.intro')}</p>
          </div>
          <div className="hm-rows">
            {FOCUS_IDS.map((id) => (
              <article key={id} id={`focus-${id}`} className="hm-row">
                <div className="hm-row-head">
                  <PillarGlyph id={id} />
                  <div>
                    <h3>{t(`focus.${id}.title`)}</h3>
                    <Twin text={tx(`focus.${id}.title`)} locale={locale} size="h3" as="text" />
                  </div>
                </div>
                <p>{t(`focus.${id}.body`)}</p>
                <div className="hm-done">
                  <span className="hm-k">{t(`focus.${id}.proofK`)}</span>
                  <p>{t(`focus.${id}.proof`)}</p>
                  <Link href={FOCUS_LINKS[id]} className="hm-more">{t(`focus.${id}.link`)} <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))}
          </div>
          {/* Websites and apps: still built, still shown, not a fifth pillar. */}
          <p className="hm-also">
            <span>{t('focus.also')}</span>{' '}
            <a href="#work" className="hm-more">{t('focus.alsoLink')} <span aria-hidden="true">→</span></a>
          </p>
        </div>
      </section>

      <section id="automation" data-ask-section="services" className="hm-sec">
        <div className="hm-wrap">
          <div className="hm-head">
            <div>
              <h2 className="hm-h2">{t('flows.title')}</h2>
              <Twin text={tx('flows.title')} locale={locale} size="h2" hash="automation" />
            </div>
            <p className="hm-lede">{t('flows.intro')}</p>
          </div>
          <FlowShowcase
            labels={{ pick: t('flows.pick'), before: t('flows.before'), after: t('flows.after') }}
            flows={FLOW_IDS.map((id) => ({
              id,
              tab: t(`flows.items.${id}.tab`),
              before: t.raw(`flows.items.${id}.before`) as string[],
              after: t.raw(`flows.items.${id}.after`) as string[],
            }))}
          />
          <p className="hm-work-note">{t('flows.note')}</p>
          <p className="mt-7">
            <Link href={FOCUS_LINKS.automation} className="hm-more">{t('focus.automation.link')} <span aria-hidden="true">→</span></Link>
          </p>
        </div>
      </section>

      <section id="tools" data-ask-section="services" className="hm-sec">
        <div className="hm-wrap">
          <div className="hm-head">
            <div>
              <h2 className="hm-h2">{t('tools.title')}</h2>
              <Twin text={tx('tools.title')} locale={locale} size="h2" hash="tools" />
            </div>
            <p className="hm-lede">{t('tools.intro')}</p>
          </div>
          <ul className="hm-tools" data-free-tools>
            {FREE_TOOLS.map((tool) => (
              <li key={tool.id}>
                <TrackedLink href={tool.href} cta="tool" service={tool.id} className="hm-tool">
                  <span className="pillar-ic" aria-hidden="true">{TOOL_ICONS[tool.id]}</span>
                  <span className="hm-k">{t(`tools.items.${tool.id}.meta`)}</span>
                  <strong>{t(`tools.items.${tool.id}.title`)}</strong>
                  <span>{t(`tools.items.${tool.id}.body`)}</span>
                  <span className="hm-more" aria-hidden="true">{t('tools.open')} →</span>
                </TrackedLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The work: every pillar above points at something here that can be
          opened, and so do the websites and apps. */}
      <section id="work" data-ask-section="services" className="hm-sec">
        <div className="hm-wrap">
          <div className="hm-head">
            <div>
              <h2 className="hm-h2">{t('examples.title')}</h2>
              <Twin text={tx('examples.title')} locale={locale} size="h2" hash="work" />
            </div>
            <p className="hm-lede">{t('examples.intro')}</p>
          </div>
          <WorkExamples
            initial={GALLERY_INITIAL}
            labels={{ filter: t('examples.filterLabel'), all: t('examples.all'), newTab: t('examples.newTab'), conceptNote: t('examples.conceptNote'), showAll: t('examples.showAll', { count: examples.length }) }}
            areas={WORK_AREAS.map((id) => ({ id, label: areaLabel(id) }))}
            items={examples.map((x) => ({
              ...x,
              areaLabel: areaLabel(x.area),
              statusLabel: t(`examples.status.${x.status}`),
              title: t(`examples.items.${x.id}.title`),
              body: t(`examples.items.${x.id}.body`),
              link: t(`examples.items.${x.id}.link`),
              alt: t(`examples.items.${x.id}.alt`),
              shots: HOME_FEATURES.includes(x.id)
                ? x.shots?.map((s) => ({ ...s, alt: t(`examples.items.${x.id}.shots.${s.id}`) }))
                : undefined,
            }))}
          />
        </div>
      </section>

      {/* Proof that we run on what we sell, in one section where there were
          four: Sofía, live. The platform and Prism are cards in the work
          gallery above, and the platform has its own page. */}
      <section id="talk-to-sofia" data-ask-section="sofia" className="hm-sec">
        <SofiaSection
          idle={t('orbIdle')}
          talking={t('orbTalk')}
          connected={t('orbLive')}
          heading={
            <>
              <div>
                <h2 className="hm-h2">{t('sofiaTitle')}</h2>
                <Twin text={tx('sofiaTitle')} locale={locale} size="h2" hash="talk-to-sofia" />
              </div>
              <p className="hm-lede">{t('sofiaBlurb')}</p>
            </>
          }
        />
      </section>

      <section id="founder" data-ask-section="founder" className="hm-sec">
        <div className="hm-wrap">
          <div className={withPhoto ? 'hm-founder' : 'hm-founder hm-founder--solo'}>
            <FounderPortrait locale={locale} className="h-auto w-full rounded-[18px] object-cover" />
            <figure className="m-0">
              <blockquote>“{t('quote')}”</blockquote>
              <figcaption><strong>{t('quoteName')}</strong> · {t('quoteRole')}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="close" data-ask-section="founder" className="hm-close">
        <div className="hm-wrap hm-stack">
          <div>
            <h2 className="hm-display">{t('ctaTitle')}</h2>
            <Twin text={tx('ctaTitle')} locale={locale} size="display" hash="close" />
          </div>
          <p className="hm-lede">{t('ctaBody')}</p>
          <InlineBooking className="max-w-3xl" />
          <p className="hm-lede">
            {cc('callHeading')}{' '}
            <a href={tel} className="hm-more">{phone}</a>
          </p>
          {latest.length > 0 && (
            <div className="mt-10 grid gap-4">
              <h2 className="hm-k">{t('insightsHeading')}</h2>
              <ul className="hm-reads">
                {latest.map((post) => (
                  <li key={post.slug}>
                    <Link href={`/insights/${post.slug}`}>
                      <span>{post.title}</span>
                      <time dateTime={post.date}>
                        {formatDate(locale as 'en' | 'es', post.date)} · {it('minRead', { minutes: post.readingMinutes })}
                      </time>
                    </Link>
                  </li>
                ))}
              </ul>
              <p><Link href="/insights" className="hm-more">{t('insightsMore')} <span aria-hidden="true">→</span></Link></p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
