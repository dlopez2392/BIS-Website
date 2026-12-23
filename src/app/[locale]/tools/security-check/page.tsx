import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { pageMetadata } from '@/lib/seo/metadata';
import { SecurityCheckForm } from '@/components/scan/SecurityCheckForm';
import { PageHeader } from '@/components/ui/PageHeader';
import { ServiceScene } from '@/components/marketing/ServiceScene';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'securityCheck' });
  return pageMetadata({ locale, path: '/tools/security-check', title: t('title'), description: t('metaDescription') });
}

export default async function SecurityCheckPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'securityCheck' });

  return (
    <main>
      <PageHeader title={t('title')} intro={t('intro')} width="5xl" scene={<ServiceScene kind="infra" />} />
      <div className="mx-auto max-w-5xl px-6 py-14">
      <SecurityCheckForm />
      </div>
    </main>
  );
}
