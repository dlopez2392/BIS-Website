import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { CapabilityChips } from '@/components/marketing/CapabilityChips';
import { CTASection } from '@/components/ui/CTASection';
import { pageMetadata } from '@/lib/seo/metadata';
import { CapabilityExplorer } from '@/components/marketing/CapabilityExplorer';
import { capabilityFamilies, capabilityGroups, expertiseIds } from '@/lib/tech/capabilities';
import { FOCUS_LINKS } from '@/lib/home/focus';
import { PageHeader } from '@/components/ui/PageHeader';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'capabilities' });
  return pageMetadata({ locale, path: '/capabilities', title: t('metaTitle'), description: t('metaDescription') });
}

export default async function CapabilitiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'capabilities' });
  const byId = Object.fromEntries(capabilityGroups.map((g) => [g.id, g]));
  const total = capabilityGroups.reduce((n, g) => n + g.items.length, 0);

  return (
    <main>
      <PageHeader title={t('title')} intro={t('intro')} width="6xl" />
      <div className="mx-auto max-w-6xl px-6 py-14">
      <CapabilityExplorer
        labels={{
          search: t('search'), placeholder: t('placeholder'), clear: t('clear'),
          idle: t('idle', { total, groups: capabilityGroups.length }),
          // `{shown}` is filled in by the browser as the visitor types.
          count: t('count', { shown: '{shown}', total }),
          none: t('none'), noneLink: t('noneLink'),
        }}
        families={capabilityFamilies.map((f) => ({
          id: f.id,
          title: t(`families.${f.id}.title`),
          blurb: t(`families.${f.id}.blurb`),
          link: { href: FOCUS_LINKS[f.pillar], label: t('familyLink') },
          groups: f.groups.map((id) => ({ id, heading: t(`groups.${id}`), items: byId[id].items })),
        }))}
      />

      {/* What the tools are for: the disciplines, as one list, at the end. */}
      <div className="mt-14 border-t border-hairline pt-2">
      <CapabilityChips
        heading={t('expertiseHeading')}
        items={expertiseIds.map((id) => t(`expertise.${id}`))}
        emphatic
      />
      </div>

      <div className="mt-16">
        <CTASection title={t('ctaTitle')} body={t('ctaBody')} />
      </div>
      </div>
    </main>
  );
}
