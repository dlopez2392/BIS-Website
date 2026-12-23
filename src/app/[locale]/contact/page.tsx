import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Check } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { CTASection } from '@/components/ui/CTASection';
import { ServiceScene } from '@/components/marketing/ServiceScene';
import { PlatformEmbed } from '@/components/platform/PlatformEmbed';
import { CallLink } from '@/components/layout/CallLink';
import { WhatsAppLink } from '@/components/layout/WhatsAppLink';
import { whatsappNumber } from '@/lib/whatsapp';
import { TalkToSofia } from '@/components/sofia/TalkToSofia';
import { pageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/contact', title: t('contactTitle'), description: t('contactDescription') });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');
  const tWhatsApp = await getTranslations({ locale, namespace: 'whatsapp' });
  const bullets = [t('b1'), t('b2'), t('b3'), t('b4')];
  const whatsapp = whatsappNumber();
  return (
    <main>
      <PageHeader title={t('title')} intro={t('intro')} scene={<ServiceScene kind="calendar" />}>
        <p className="ground-muted mt-8 text-sm">{t('callHeading')}</p>
        <CallLink className="ground-link mt-1 inline-flex items-center gap-2 py-1.5 text-2xl font-extrabold" />
      </PageHeader>

      {/* The form first, on every screen: it is what the page is for. What
          the assessment covers, and the other ways to reach us, sit beside
          it, and follow it on a phone. */}
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-14 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:py-16">
        <div>
          <PlatformEmbed kind="form" />
          <p className="mt-4 text-xs text-ink-muted">{t('poweredBy')}</p>
        </div>
        <div className="space-y-6">
          <ul className="space-y-3 rounded-xl border border-hairline bg-surface-alt p-6">
            {bullets.map((b) => (
              <li key={b} className="flex gap-3 text-ink">
                <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-link" />{b}
              </li>
            ))}
          </ul>
          {whatsapp && (
            <div className="rounded-xl border border-hairline p-6 text-sm text-ink-muted">
              <h2 className="text-base font-bold text-ink">{tWhatsApp('contactHeading')}</h2>
              <p className="mt-1">{tWhatsApp('contactBody')}</p>
              {/* WhatsApp's own green, deliberately off the site palette: the
                  colour is most of what makes the button recognisable. */}
              <WhatsAppLink
                number={whatsapp}
                withLabel
                iconSize={18}
                className="mt-3 inline-flex items-center gap-2 rounded-md bg-[#25D366] px-4 py-2 font-semibold text-[#0b0a18] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              />
            </div>
          )}
          <div className="rounded-xl border border-hairline p-6 text-sm text-ink-muted">
            <h2 className="text-base font-bold text-ink">{t('localOps')}</h2>
            <p className="mt-1">{t('localOpsValue')}</p>
          </div>
        </div>
      </div>

      {/* Deliberately above the scheduler, because its copy sends anyone who
          actually wants an appointment down to it. Reversed, the panel would
          be offering an alternative to something already behind them. */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="border-t border-hairline pt-14">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">{t('sofiaHeading')}</h2>
          <div className="mt-8 max-w-3xl">
            <TalkToSofia placement="contact" title={t('sofiaTitle')} blurb={t('sofiaBlurb')} />
          </div>
        </div>
      </section>

      <CTASection title={t('bookHeading')} body={t('bookSubtext')} />
    </main>
  );
}
