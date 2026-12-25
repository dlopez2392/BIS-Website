import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from './LocaleSwitcher';
import { MobileNav } from './MobileNav';
import { Wordmark } from './Wordmark';
import { CallLink } from './CallLink';
import { WhatsAppLink } from './WhatsAppLink';
import { whatsappNumber } from '@/lib/whatsapp';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { BOOK_HREF, BUILD_LINK, PILLAR_LINKS, PRIMARY_NAV } from '@/lib/nav';
import { PillarIcon } from '@/components/marketing/PillarIcon';
import { TrackedLink } from '@/components/marketing/TrackedLink';

export function Header() {
  const t = useTranslations('nav');
  // Read on the server and passed down, so the env var is resolved once rather
  // than in every placement.
  const whatsapp = whatsappNumber();
  return (
    <header className="vt-header sticky top-0 z-50 border-b border-hairline bg-surface/80 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="inline-flex min-h-11 items-center font-extrabold tracking-tight text-ink">
          <Wordmark />
        </Link>
        <nav aria-label={t('mainLabel')} className="hidden items-center gap-6 lg:flex">
          {/* Services is a link, and on hover or keyboard focus it opens the
              four pillars beneath it. No script: `group-hover` and
              `group-focus-within` do the opening, so the menu works before
              the page hydrates and closes when focus leaves it. */}
          <div className="group relative">
            <Link href="/services" className="inline-flex items-center gap-1 py-2 text-sm text-ink-muted hover:text-ink" aria-haspopup="true">
              {t('services')}
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="motion-safe:transition-transform group-hover:rotate-180 group-focus-within:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
            </Link>
            <div className="invisible absolute left-0 top-full z-50 w-[22rem] pt-2 opacity-0 motion-safe:transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100" data-services-menu>
              <ul className="rounded-xl border border-hairline bg-surface p-2 shadow-2xl">
                {PILLAR_LINKS.map((p) => (
                  <li key={p.id}>
                    <Link href={p.href} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-surface-alt focus-visible:bg-surface-alt">
                      <PillarIcon id={p.id} />
                      <span>
                        <span className="block text-sm font-bold text-ink">{t(`pillars.${p.id}.title`)}</span>
                        <span className="block text-sm text-ink-muted">{t(`pillars.${p.id}.line`)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
                <li className="mt-1 border-t border-hairline pt-1">
                  <Link href={BUILD_LINK} className="block rounded-lg px-3 py-2.5 text-sm text-ink-muted hover:bg-surface-alt hover:text-ink focus-visible:bg-surface-alt">{t('build')}</Link>
                </li>
              </ul>
            </div>
          </div>
          {PRIMARY_NAV.map((it) => (
            <Link key={it.href} href={it.href} className="py-2 text-sm text-ink-muted hover:text-ink">
              {t(it.key)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <CallLink className="hidden items-center gap-2 text-sm font-bold text-ink-muted hover:text-ink xl:inline-flex" />
          <WhatsAppLink
            number={whatsapp}
            className="hidden items-center text-ink-muted hover:text-ink xl:inline-flex"
            iconSize={18}
          />
          <LocaleSwitcher />
          <ThemeToggle label={t('toggleTheme')} />
          {/* Icon-only tap-to-call, one tap with no menu — mobile visitors are the ones who dial. */}
          <CallLink
            withNumber={false}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-hairline text-ink hover:bg-surface-alt xl:hidden"
          />
          {/* Beside tap-to-call, because the phone is where a Valley visitor
              is already holding the site. */}
          <WhatsAppLink
            number={whatsapp}
            iconSize={18}
            className="hidden h-11 w-11 items-center justify-center rounded-md border border-hairline text-ink hover:bg-surface-alt min-[440px]:inline-flex xl:hidden"
          />
          {/* The one solid button in the bar. On this site solid means "book". */}
          <TrackedLink href={BOOK_HREF} cta="header" className="ground-btn hidden h-11 items-center rounded-lg px-4 text-sm font-bold sm:inline-flex" data-header-book>
            {t('bookShort')}
          </TrackedLink>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
