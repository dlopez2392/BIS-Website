import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { pageMetadata } from '@/lib/seo/metadata';
import { FirstHourBack } from '@/components/estimate/FirstHourBack';
import { PageHeader } from '@/components/ui/PageHeader';
import { ServiceScene } from '@/components/marketing/ServiceScene';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'firstHourBack' });
  return pageMetadata({ locale, path: '/tools/first-hour-back', title: t('metaTitle'), description: t('metaDescription') });
}

export default async function FirstHourBackPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'firstHourBack' });

  return (
    <main>
      <PageHeader title={t('title')} intro={t('intro')} width="5xl" scene={<ServiceScene kind="clock" />} />
      <div className="mx-auto max-w-5xl px-6 py-14">
      <FirstHourBack />
      </div>
    </main>
  );
}
