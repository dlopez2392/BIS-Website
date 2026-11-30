import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Check, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { TrackedLink } from '@/components/marketing/TrackedLink';
import { CTASection } from '@/components/ui/CTASection';
import { PageHeader } from '@/components/ui/PageHeader';
import { pageMetadata } from '@/lib/seo/metadata';

const PATH = '/services/cyber-insurance-readiness';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'cyberReadiness' });
  return pageMetadata({ locale, path: PATH, title: t('metaTitle'), description: t('metaDescription') });
}

type Step = { title: string; body: string };
type Faq = { q: string; a: string };

/**
 * The cyber-insurance readiness program (added 2026-11). Written for the
 * owner whose carrier or agent has just sent a questionnaire they can't
 * answer "yes" to: why it got harder, what carriers check, how the program
 * runs, what they keep, who it suits, and the line BIS holds (the client
 * signs the application; BIS supplies the evidence, never the answers).
 * A short band speaks to insurance agents, who are the referral channel.
 * No prices, as on /services, by the owner's choice.
 */
export default async function CyberReadinessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('cyberReadiness');
  const tServices = await getTranslations('services');

  const why = t.raw('whyItems') as string[];
  const must = t.raw('must') as string[];
  const rated = t.raw('rated') as string[];
  const steps = t.raw('steps') as Step[];
  const get = t.raw('get') as string[];
  const forWho = t.raw('for') as Step[];
  const faq = t.raw('faq') as Faq[];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <PageHeader kicker={t('kicker')} title={t('title')} intro={t('intro')}>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <TrackedLink href="/contact" cta="assessment" className="ground-btn inline-flex items-center rounded-lg px-6 py-3 font-bold">
            {tServices('heroCta')}
          </TrackedLink>
          <Link href="/tools/security-check" className="ground-link font-semibold">{t('secondaryCta')}</Link>
        </div>
      </PageHeader>

      <section aria-labelledby="why-h" className="mx-auto max-w-6xl px-6 py-16">
        <h2 id="why-h" className="text-3xl font-extrabold tracking-tight text-ink">{t('whyHeading')}</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {why.map((item) => (
            <li key={item} className="rounded-xl border border-hairline bg-surface-alt p-5 text-ink-muted">{item}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="checks-h" className="border-t border-hairline">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 id="checks-h" className="text-3xl font-extrabold tracking-tight text-ink">{t('checksHeading')}</h2>
          <p className="mt-3 max-w-2xl text-ink-muted">{t('checksIntro')}</p>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-hairline p-6">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
                <ShieldAlert aria-hidden="true" size={16} />
                {t('mustLabel')}
              </h3>
              <ul className="mt-4 space-y-3">
                {must.map((item) => (
                  <li key={item} className="flex gap-3 text-ink">
                    <Check aria-hidden="true" className="mt-0.5 h-5 w-5 flex-none text-link" />
                    <span className="font-semibold">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-hairline p-6">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
                <ShieldCheck aria-hidden="true" size={16} />
                {t('ratedLabel')}
              </h3>
              <ul className="mt-4 space-y-3">
                {rated.map((item) => (
                  <li key={item} className="flex gap-3 text-ink-muted">
                    <Check aria-hidden="true" className="mt-0.5 h-5 w-5 flex-none text-link" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="steps-h" className="border-t border-hairline">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 id="steps-h" className="text-3xl font-extrabold tracking-tight text-ink">{t('stepsHeading')}</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-xl border border-hairline p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-accent tabular-nums">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="get-h" className="border-t border-hairline">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2">
          <div>
            <h2 id="get-h" className="text-3xl font-extrabold tracking-tight text-ink">{t('getHeading')}</h2>
            <ul className="mt-6 space-y-3">
              {get.map((item) => (
                <li key={item} className="flex gap-3 text-ink-muted">
                  <Check aria-hidden="true" className="mt-0.5 h-5 w-5 flex-none text-link" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink">{t('forHeading')}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {forWho.map((item) => (
                <li key={item.title} className="rounded-xl border border-hairline bg-surface-alt p-5">
                  <h3 className="font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="line-h" className="border-t border-hairline">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-16 lg:grid-cols-2">
          <div className="rounded-xl bg-surface-alt p-6">
            <h2 id="line-h" className="text-2xl font-bold text-ink">{t('lineHeading')}</h2>
            <p className="mt-3 text-ink-muted">{t('lineBody')}</p>
          </div>
          <div className="rounded-xl border border-hairline p-6">
            <h2 className="text-2xl font-bold text-ink">{t('agentsHeading')}</h2>
            <p className="mt-3 text-ink-muted">{t('agentsBody')}</p>
            <p className="mt-4">
              <Link href="/contact" className="font-semibold text-link hover:underline">
                {t('agentsCta')} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="cyber-faq-h" className="border-t border-hairline">
        <div className="mx-auto max-w-3xl px-6 py-16">
          <h2 id="cyber-faq-h" className="text-3xl font-extrabold tracking-tight text-ink">{t('faqHeading')}</h2>
          <div className="mt-6 divide-y divide-hairline border-y border-hairline">
            {faq.map((item) => (
              <details key={item.q} className="group/faq py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink marker:content-none hover:text-link focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <span aria-hidden="true" className="text-ink-muted group-open/faq:rotate-45 motion-safe:transition">+</span>
                </summary>
                <p className="mt-3 text-ink-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CTASection title={t('ctaTitle')} body={t('ctaBody')} />
    </main>
  );
}
