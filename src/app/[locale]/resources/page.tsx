import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo/metadata';
import { resources } from '@/lib/resources';
import { Arrow } from '@/components/ui/Arrow';
import { PageHeader } from '@/components/ui/PageHeader';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'resources' });
  return pageMetadata({ locale, path: '/resources', title: t('libraryTitle'), description: t('libraryMetaDescription') });
}

export default async function ResourcesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'resources' });

  return (
    <main>
      <PageHeader art="indAgriculture" title={t('libraryTitle')} intro={t('libraryIntro')} width="5xl" />
      <div className="mx-auto max-w-5xl px-6 pt-4 pb-16">
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {resources.map((r) => (
          <Link key={r.slug} href={`/resources/${r.slug}`} className="group block rounded-xl border border-hairline bg-surface-alt p-6 transition hover:border-primary">
            <h2 className="text-xl font-bold text-ink group-hover:text-link">{t(`items.${r.slug}.title`)}</h2>
            <p className="mt-2 text-sm text-ink-muted">{t(`items.${r.slug}.blurb`)}</p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">{t('getLabel')} <Arrow /></p>
          </Link>
        ))}
      </div>
      </div>
    </main>
  );
}
