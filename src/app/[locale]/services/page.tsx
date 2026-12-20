import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { Globe, PhoneCall } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { ServiceSection } from '@/components/marketing/ServiceSection';
import { ServiceScene } from '@/components/marketing/ServiceScene';
import { TrackedLink } from '@/components/marketing/TrackedLink';
import { TourShot } from '@/components/marketing/TourShot';
import { CTASection } from '@/components/ui/CTASection';
import { PageHeader } from '@/components/ui/PageHeader';
import { TalkToSofia } from '@/components/sofia/TalkToSofia';
import { pageMetadata } from '@/lib/seo/metadata';
import { PILLAR_ICONS } from '@/components/marketing/PillarIcon';
import type { FocusId } from '@/lib/home/focus';
import { BUILD_ANCHOR, SERVICE_ANCHORS } from '@/lib/service-groups';
import { SERVICES_FAQ } from '@/lib/faq';
import { shotSrc, tourSections, tourShot } from '@/lib/platform-tour';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/services', title: t('servicesTitle'), description: t('servicesDescription') });
}

/** The pillar's own mark, at the size this page's index and headings use. */
function PillarMark({ id }: { id: FocusId }) {
  const Icon = PILLAR_ICONS[id];
  return <Icon size={16} />;
}

/** Where the BIS Platform section lives. Not a SERVICE_ANCHORS entry: the
 *  four groups there are the pillars the home page, the menu, the footer and
 *  the business schema list; the platform has its own nav item and page, and
 *  is shown here after them, beside websites and apps. */
const PLATFORM_ANCHOR = 'platform';

/**
 * /services, a page a business owner can decide on: an index of the four
 * pillars (AI, automation, IT, cybersecurity; the same four, in the same
 * order, as the home page and the menu), then one section each (who it is
 * for, what they get, the proof, a free first step and a way to talk about
 * it), then websites, apps and the platform under their own heading, how an
 * engagement runs, the questions owners ask first, and the booking band. No prices and no client names yet, by the owner's choice; the
 * pricing paragraph is the How We Work page's own.
 */
export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('services');
  const tHome = await getTranslations('home');
  const tHow = await getTranslations('howWeWork');
  const tFaq = await getTranslations('faq');
  const tPlatform = await getTranslations('platform');

  const call = tourShot('spanish');
  // What each pillar shows above its proof. AI shows the real thing, a call
  // Sofía took in Spanish; automation shows paperwork coming out done; IT
  // shows the one-page report (a concept, and labelled as one); security
  // shows the shield.
  const visuals: Record<string, ReactNode> = {
    g1: (
      <figure className="m-0">
        <Image src={shotSrc(call, locale)} alt={tHome('examples.items.sofia.alt')} width={call.width} height={call.height} sizes="(min-width: 1024px) 22rem, 100vw" className="h-auto w-full rounded-xl border border-hairline" />
        <figcaption className="mt-2 text-xs text-ink-muted">{tPlatform('sampleCaption')}</figcaption>
      </figure>
    ),
    g2: <ServiceScene kind="ai" />,
    g3: (
      <figure className="m-0">
        <Image src="/work/examples/concept-it-report.2.webp" alt={tHome('examples.items.conceptIt.alt')} width={1600} height={1000} sizes="(min-width: 1024px) 22rem, 100vw" className="h-auto w-full rounded-xl border border-hairline" />
        <figcaption className="mt-2 text-xs text-ink-muted">{tHome('examples.conceptNote')}</figcaption>
      </figure>
    ),
    g4: <ServiceScene kind="infra" />,
  };

  const groups = [
    { key: 'g1', anchor: SERVICE_ANCHORS.g1, icon: <PillarMark id="ai" />, proofLabel: tHome('kDelivered'), firstStepHref: '/#talk-to-sofia' },
    { key: 'g2', anchor: SERVICE_ANCHORS.g2, icon: <PillarMark id="automation" />, proofLabel: t('proofLive'), firstStepHref: '/tools/first-hour-back' },
    { key: 'g3', anchor: SERVICE_ANCHORS.g3, icon: <PillarMark id="it" />, proofLabel: tHome('kDelivered'), firstStepHref: '/how-we-work' },
    { key: 'g4', anchor: SERVICE_ANCHORS.g4, icon: <PillarMark id="security" />, proofLabel: t('proofLive'), firstStepHref: '/tools/security-check' },
  ] as const;

  // The index is the four pillars and nothing else. Websites, apps and the
  // platform follow them further down, under their own heading.
  const index: { href: string; icon: ReactNode; title: string; outcome: string }[] =
    groups.map((g) => ({ href: `#${g.anchor}`, icon: g.icon, title: t(`${g.key}Title`), outcome: t(`detail.${g.key}.outcome`) }));

  const booking = tourSections.find((s) => s.id === 'booking');
  const steps = [1, 2, 3, 4].map((n) => ({ title: tHow(`step${n}Title`), body: tHow(`step${n}Body`) }));

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SERVICES_FAQ.map((id) => ({
      '@type': 'Question',
      name: tFaq(`items.${id}.q`),
      acceptedAnswer: { '@type': 'Answer', text: tFaq(`items.${id}.a`) },
    })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <PageHeader kicker={t('pageKicker')} title={t('pageTitle')} intro={t('pageIntro')}>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <TrackedLink href="/contact" cta="assessment" className="ground-btn inline-flex items-center rounded-lg px-6 py-3 font-bold">
            {t('heroCta')}
          </TrackedLink>
          <Link href="/how-we-work" className="ground-link font-semibold">{t('heroSecondary')}</Link>
        </div>
      </PageHeader>

      {/* The index: four cards that answer "which of these is me?" before
          the reader has scrolled, each jumping to its section. */}
      <nav aria-label={t('indexLabel')} className="mx-auto max-w-6xl px-6 pt-12">
        <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">{t('indexLabel')}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {index.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="flex h-full flex-col rounded-xl border border-hairline bg-surface-alt p-5 hover:border-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link motion-safe:transition"
              >
                <span aria-hidden="true" className="text-link">{item.icon}</span>
                <span className="mt-3 font-bold text-ink">{item.title}</span>
                <span className="mt-1 text-sm text-ink-muted">{item.outcome}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto max-w-6xl px-6 pt-12">
        {groups.map((g, i) => (
          <ServiceSection
            key={g.key}
            id={g.anchor}
            index={i + 1}
            icon={g.icon}
            title={t(`${g.key}Title`)}
            outcome={t(`detail.${g.key}.outcome`)}
            body={t(`${g.key}Body`)}
            needIfLabel={t('needIfLabel')}
            needIf={t.raw(`detail.${g.key}.needIf`) as string[]}
            getLabel={t('getLabel')}
            get={t.raw(`detail.${g.key}.get`) as string[]}
            toolsLabel={t('toolsLabel')}
            tools={t.raw(`detail.${g.key}.tools`) as string[]}
            proofLabel={g.proofLabel}
            proof={t(`${g.key}Proof`)}
            firstStepLabel={t('firstStepLabel')}
            firstStep={{ href: g.firstStepHref, label: t(`detail.${g.key}.firstStep`) }}
            cta={{ href: '/contact', label: t(`detail.${g.key}.cta`) }}
            visual={visuals[g.key]}
          >
            {/* The cyber-insurance readiness program is part of cybersecurity,
                so it is announced here, under the section it belongs to,
                and has its own page for the detail. */}
            {g.key === 'g4' && (
              <Link
                href="/services/cyber-insurance-readiness"
                className="mt-10 flex max-w-4xl flex-col gap-1 rounded-xl border border-hairline bg-surface-alt p-5 hover:border-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link motion-safe:transition"
              >
                <span className="text-xs font-bold uppercase tracking-widest text-accent">{t('cyberCallout.kicker')}</span>
                <span className="font-bold text-ink">{t('cyberCallout.title')}</span>
                <span className="text-sm text-ink-muted">{t('cyberCallout.body')}</span>
                <span className="mt-2 font-semibold text-link">{t('cyberCallout.link')} <span aria-hidden="true">→</span></span>
              </Link>
            )}
          </ServiceSection>
        ))}

        {/* Sold and shown, but not among the four: websites and apps, and
            the platform. One heading sets them apart from the pillars. */}
        <div className="border-t border-hairline pt-14">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">{t('alsoKicker')}</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">{t('alsoTitle')}</h2>
          <p className="mt-3 max-w-2xl text-ink-muted">{t('alsoBody')}</p>
        </div>

        <ServiceSection
          id={BUILD_ANCHOR}
          index={5}
          icon={<Globe size={16} />}
          title={t('build.title')}
          outcome={t('build.outcome')}
          body={t('build.body')}
          needIfLabel={t('needIfLabel')}
          needIf={t.raw('build.needIf') as string[]}
          getLabel={t('getLabel')}
          get={t.raw('build.get') as string[]}
          toolsLabel={t('toolsLabel')}
          tools={t.raw('build.tools') as string[]}
          proofLabel={tHome('kEveryBuild')}
          proof={t('build.proof')}
          firstStepLabel={t('firstStepLabel')}
          firstStep={{ href: '/#work', label: t('build.firstStep') }}
          cta={{ href: '/contact', label: t('build.cta') }}
          visual={<ServiceScene kind="web" />}
        />

        <ServiceSection
          id={PLATFORM_ANCHOR}
          index={6}
          icon={<PhoneCall size={16} />}
          title={t('platform.title')}
          outcome={t('platform.outcome')}
          body={t('platform.body')}
          needIfLabel={t('needIfLabel')}
          needIf={t.raw('platform.needIf') as string[]}
          getLabel={t('getLabel')}
          get={t.raw('platform.get') as string[]}
          proofLabel={t('proofLive')}
          proof={t('platform.proof')}
          firstStepLabel={t('firstStepLabel')}
          firstStep={{ href: '/platform', label: t('platform.firstStep') }}
          cta={{ href: '/contact', label: t('platform.cta') }}
          visual={booking && 'phone' in booking ? (
            <TourShot
              slot={booking.shot}
              phone={booking.phone}
              label={t('platform.phoneLabel')}
              alt={tPlatform('alt.booking')}
              caption={tPlatform('sampleCaption')}
            />
          ) : undefined}
        >
          {/* The proof the section names, one press away. */}
          <div className="mt-10 max-w-4xl">
            <TalkToSofia placement="services" title={t('sofiaTitle')} blurb={t('platform.proof')} />
          </div>
        </ServiceSection>
      </div>

      <section aria-labelledby="process-h" className="border-t border-hairline">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 id="process-h" className="text-3xl font-extrabold tracking-tight text-ink">{t('processHeading')}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-xl border border-hairline p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-accent tabular-nums">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 max-w-3xl rounded-xl bg-surface-alt p-5">
            <h3 className="font-bold text-ink">{tHow('pricingHeading')}</h3>
            <p className="mt-2 text-sm text-ink-muted">{tHow('pricingBody')}</p>
          </div>
          <p className="mt-6">
            <Link href="/how-we-work" className="font-semibold text-link hover:underline">{t('processMore')} <span aria-hidden="true">→</span></Link>
          </p>
        </div>
      </section>

      <section aria-labelledby="faq-h" className="border-t border-hairline">
        <div className="mx-auto max-w-3xl px-6 py-16">
          <h2 id="faq-h" className="text-3xl font-extrabold tracking-tight text-ink">{t('faqHeading')}</h2>
          <div className="mt-6 divide-y divide-hairline border-y border-hairline">
            {SERVICES_FAQ.map((id) => (
              <details key={id} className="group/faq py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink marker:content-none hover:text-link focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link [&::-webkit-details-marker]:hidden">
                  <span>{tFaq(`items.${id}.q`)}</span>
                  <span aria-hidden="true" className="text-ink-muted group-open/faq:rotate-45 motion-safe:transition">+</span>
                </summary>
                <p className="mt-3 text-ink-muted">{tFaq(`items.${id}.a`)}</p>
              </details>
            ))}
          </div>
          <p className="mt-6">
            <Link href="/faq" className="font-semibold text-link hover:underline">{t('faqMore')} <span aria-hidden="true">→</span></Link>
          </p>
        </div>
      </section>

      <CTASection title={t('ctaTitle')} body={t('ctaBody')} />
    </main>
  );
}
