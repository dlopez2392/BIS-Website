import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, BUSINESS_ID } from '@/lib/seo/schema';
import { JsonLd } from '@/components/seo/JsonLd';
import { CTASection } from '@/components/ui/CTASection';
import { TalkToSofia } from '@/components/sofia/TalkToSofia';
import {
  industryPages, getIndustry,
  type IndustryWorkflow, type IndustryQuestion, type IndustryArtifact as Artifact,
} from '@/lib/industries';
import { IndustryArtifact } from '@/components/marketing/IndustryArtifact';
import { MotionControl } from '@/components/home/MotionControl';
import { IndustryScene } from '@/components/marketing/IndustryScene';
import { cityPages } from '@/lib/cities';
import { PlatformProof } from '@/components/marketing/PlatformProof';
import { tourShot } from '@/lib/platform-tour';

export function generateStaticParams() {
  return industryPages.map((i) => ({ industry: i.id }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string; industry: string }> },
): Promise<Metadata> {
  const { locale, industry } = await params;
  if (!getIndustry(industry)) return {};
  const t = await getTranslations({ locale, namespace: 'industries' });
  return pageMetadata({
    locale,
    path: `/industries/${industry}`,
    title: t(`pages.${industry}.metaTitle`),
    description: t(`pages.${industry}.metaDescription`),
  });
}

export default async function IndustryPage(
  { params }: { params: Promise<{ locale: string; industry: string }> },
) {
  const { locale, industry } = await params;
  setRequestLocale(locale);
  const entry = getIndustry(industry);
  if (!entry) notFound();

  const t = await getTranslations({ locale, namespace: 'industries' });
  const tNav = await getTranslations({ locale, namespace: 'nav' });
  const p = await getTranslations({ locale, namespace: 'platform' });
  const workflows = t.raw(`pages.${industry}.workflows`) as IndustryWorkflow[];
  const questions = t.raw(`pages.${industry}.faq`) as IndustryQuestion[];
  const artifact = t.raw(`pages.${industry}.artifact`) as Artifact;
  const others = industryPages.filter((o) => o.id !== entry.id);

  // Scoped to this industry so each page claims the work it actually describes
  // rather than repeating the sitewide service list, and points back at the
  // one business entity — the same shape the city pages use.
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: t(`pages.${industry}.metaTitle`),
    serviceType: 'IT & AI consulting',
    description: t(`pages.${industry}.metaDescription`),
    provider: { '@id': BUSINESS_ID },
    areaServed: { '@type': 'Place', name: 'Rio Grande Valley' },
    availableLanguage: ['English', 'Spanish'],
  };

  // The questions are the page's most quotable part, so they are marked up as
  // questions rather than left as prose an answer engine has to infer.
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <main>
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd
        data={breadcrumbSchema({
          locale,
          trail: [
            { name: tNav('home'), path: '/' },
            { name: t('shared.eyebrow'), path: '/industries' },
            { name: t(entry.labelKey), path: `/industries/${entry.id}` },
          ],
        })}
      />

      {/* The same scene as this industry's card on /industries, so a visitor
          who arrives from that card, or from search, lands on the object they
          recognise. Beside the headline on a wide screen, under it on a phone. */}
      <section className="mx-auto grid max-w-4xl items-center gap-8 px-6 pt-20 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-accent">{t(entry.labelKey)}</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-ink">{t(`pages.${industry}.heading`)}</h1>
          <p className="mt-4 text-lg text-ink-muted">{t(`pages.${industry}.intro`)}</p>
        </div>
        <div>
          <IndustryScene kind={entry.id} band={false} />
          <div className="mt-3"><MotionControl /></div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pt-14">
        <h2 className="text-xs font-bold uppercase tracking-widest text-accent">{t('shared.workHeading')}</h2>
        <div className="mt-4 divide-y divide-hairline border-y border-hairline">
          {workflows.map((w) => (
            <div key={w.title} className="py-6">
              <h3 className="text-xl font-bold text-ink">{w.title}</h3>
              <p className="mt-2 text-ink-muted">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pt-14">
        <h2 className="text-xs font-bold uppercase tracking-widest text-accent">{t('shared.sofiaHeading')}</h2>
        <p className="mt-4 rounded-md bg-surface-alt p-6 text-ink">{t(`pages.${industry}.sofia`)}</p>
        {/* The paragraph above is the argument, written for this trade. This
            is the same argument the visitor can test for themselves without
            dialling — which is the only version of it they have no reason to
            discount. */}
        <div className="mt-6">
          <TalkToSofia
            placement="industry"
            title={t('shared.sofiaTryTitle')}
            blurb={t('shared.sofiaTryBlurb')}
          />
        </div>
        <p className="mt-3 text-sm">
          <Link href="/work" className="text-link underline">{t('shared.sofiaLink')}</Link>
        </p>
      </section>

      {/* The paragraph above says what lands on the owner's desk; this is it.
          Proof, not a slide: the same principle /work runs on. */}
      <section className="mx-auto max-w-4xl px-6 pt-14">
        <h2 className="text-xs font-bold uppercase tracking-widest text-accent">{t('shared.artifactHeading')}</h2>
        <div className="mt-4">
          <IndustryArtifact
            artifact={artifact}
            heading={t('shared.artifactHeading')}
            caption={t('shared.artifactCaption')}
          />
        </div>
      </section>

      {/* Straight after the Sofía section, which is where this page has just
          claimed she answers in both languages. The capture is the SPANISH
          call detail — the one screen that shows the claim being true rather
          than restated, and the single strongest thing to put in front of a
          Valley business owner. */}
      <section className="mx-auto max-w-4xl px-6 pt-14">
        <PlatformProof
          shot={tourShot('spanish')}
          alt={p('alt.spanish')}
          caption={p('sampleCaption')}
          kicker={t('shared.platformKicker')}
          title={t('shared.platformTitle')}
          body={t('shared.platformBody')}
          linkLabel={t('shared.platformLink')}
        />
      </section>

      <section className="mx-auto max-w-4xl px-6 pt-14">
        <h2 className="text-xs font-bold uppercase tracking-widest text-accent">{t('shared.faqHeading')}</h2>
        <dl className="mt-4 divide-y divide-hairline border-y border-hairline">
          {questions.map((item) => (
            <div key={item.q} className="py-6">
              <dt className="text-lg font-semibold text-ink">{item.q}</dt>
              <dd className="mt-2 text-ink-muted">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-4xl px-6 pt-14">
        <h2 className="text-xs font-bold uppercase tracking-widest text-accent">{t('shared.othersHeading')}</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {others.map((o) => (
            <li key={o.id}>
              <Link
                href={`/industries/${o.id}`}
                className="inline-block rounded-full border border-hairline px-4 py-2 text-sm text-ink hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              >
                {t(o.labelKey)}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-4xl px-6 pt-14 pb-20">
        <h2 className="text-xs font-bold uppercase tracking-widest text-accent">{t('shared.citiesHeading')}</h2>
        <p className="mt-3 text-ink-muted">{t('shared.citiesBody')}</p>
        <ul className="mt-4 flex flex-wrap gap-3">
          {cityPages.map((city) => (
            <li key={city.id}>
              <Link
                href={`/service-area/${city.id}`}
                className="inline-block rounded-full border border-hairline px-4 py-2 text-sm text-ink hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              >
                {city.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CTASection title={t('shared.ctaTitle')} body={t('shared.ctaBody')} />
    </main>
  );
}
