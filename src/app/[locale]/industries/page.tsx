import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { IndustryCard } from '@/components/marketing/IndustryCard';
import { industryPages } from '@/lib/industries';
import { IndustryScene } from '@/components/marketing/IndustryScene';
import { CTASection } from '@/components/ui/CTASection';
import { ServiceScene } from '@/components/marketing/ServiceScene';
import { MotionControl } from '@/components/home/MotionControl';
import { PageHeader } from '@/components/ui/PageHeader';
import { pageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/industries', title: t('industriesTitle'), description: t('industriesDescription') });
}

export default async function IndustriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('industries');
  // Card copy is keyed off the same list the detail pages are generated from,
  // so a sixth industry cannot appear here without a page behind it.
  const CARD_KEYS = {
    legal: { title: 'legalTitle', body: 'legalBody' },
    medical: { title: 'medTitle', body: 'medBody' },
    logistics: { title: 'logTitle', body: 'logBody' },
    trades: { title: 'tradesTitle', body: 'tradesBody' },
    agriculture: { title: 'agTitle', body: 'agBody' },
  } as const;
  const cards = industryPages.map((i) => ({
    label: t(i.labelKey),
    title: t(CARD_KEYS[i.id].title),
    body: t(CARD_KEYS[i.id].body),
    href: `/industries/${i.id}`,
    visual: <IndustryScene kind={i.id} />,
  }));
  return (
    <main>
      <PageHeader art="headerIndustries" title={t('title')} intro={t('intro')}>
        <div className="mt-4"><MotionControl /></div>
      </PageHeader>
      <section className="mx-auto max-w-6xl px-6 pt-12 pb-16">
        <div className="grid gap-6 md:grid-cols-3">
          {cards.map((c2) => <IndustryCard key={c2.label} {...c2} />)}
          {/* Five industries in a three-column grid left a sixth cell empty,
              and the page reading as unfinished. The sixth is the honest
              answer to everyone the five do not name. */}
          <IndustryCard label={t('otherLabel')} title={t('otherTitle')} body={t('otherBody')} href="/contact" visual={<ServiceScene kind="chat" band />} />
        </div>
      </section>
      <CTASection title={t('ctaTitle')} body={t('ctaBody')} />
    </main>
  );
}
