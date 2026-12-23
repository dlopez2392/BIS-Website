import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo/metadata';
import { articleSchema, breadcrumbSchema } from '@/lib/seo/schema';
import { JsonLd } from '@/components/seo/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { CTASection } from '@/components/ui/CTASection';
import { INSIGHT_ART } from '@/lib/insights/art';
import { getPost, allSlugs, formatDate } from '@/lib/insights';

export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string; slug: string }> },
): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(locale as 'en' | 'es', slug);
  if (!post) return {};
  return pageMetadata({ locale, path: `/insights/${slug}`, title: post.meta.seoTitle ?? post.meta.title, description: post.meta.description });
}

export default async function InsightPostPage(
  { params }: { params: Promise<{ locale: string; slug: string }> },
) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const loc = locale as 'en' | 'es';
  const post = await getPost(loc, slug);
  if (!post) notFound();
  const { Content, meta } = post;
  const t = await getTranslations({ locale, namespace: 'insights' });
  const tNav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <main>
      <JsonLd
        data={articleSchema({
          locale,
          slug,
          title: meta.title,
          description: meta.description,
          date: meta.date,
          category: t(`categories.${meta.category}`),
        })}
      />
      <JsonLd
        data={breadcrumbSchema({
          locale,
          trail: [
            { name: tNav('home'), path: '/' },
            { name: t('heading'), path: '/insights' },
            { name: meta.title, path: `/insights/${slug}` },
          ],
        })}
      />
      <PageHeader
        art={INSIGHT_ART[slug]}
        kicker={t(`categories.${meta.category}`)}
        title={meta.title}
        meta={`${formatDate(loc, meta.date)} · ${t('minRead', { minutes: meta.readingMinutes })}`}
        width="5xl"
      />
      <div className="mx-auto max-w-5xl px-6 pt-8 pb-20">
        <Link href="/insights" className="inline-block py-1.5 text-sm text-link hover:underline">{t('backToInsights')}</Link>
        <article className="mt-6 max-w-3xl">
          <Content />
        </article>
      </div>
      <CTASection title={t('ctaTitle')} body={t('ctaBody')} />
    </main>
  );
}
