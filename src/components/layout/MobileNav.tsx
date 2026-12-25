'use client';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CallLink } from './CallLink';
import { WhatsAppLink } from './WhatsAppLink';
import { whatsappNumber } from '@/lib/whatsapp';
import { TrackedLink } from '@/components/marketing/TrackedLink';
import { BOOK_HREF, BUILD_LINK, PILLAR_LINKS, PRIMARY_NAV, SECONDARY_NAV } from '@/lib/nav';

/**
 * The menu below the desktop bar's breakpoint. It fills the screen under the
 * header and scrolls on its own: it used to be a short panel with the page
 * showing beneath it, which read as broken, and it had no way to book. The
 * page behind it is locked while it is open, and Escape closes it.
 *
 * The panel is `absolute` under the sticky header, not `fixed`: the header's
 * backdrop blur makes it the containing block for fixed children, so a fixed
 * panel would be sized to the header itself.
 *
 * Every row is at least 44px tall, the size a thumb needs.
 */
export function MobileNav() {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', onKey); };
  }, [open]);

  const row = 'flex min-h-11 items-center text-base text-ink-muted hover:text-ink';

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? t('closeMenu') : t('openMenu')}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-hairline text-ink hover:bg-surface-alt"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && (
        <nav
          id="mobile-menu"
          aria-label={t('mainLabel')}
          className="absolute inset-x-0 top-full z-50 h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain border-t border-hairline bg-surface px-6 pb-10 pt-5"
        >
          <TrackedLink href={BOOK_HREF} cta="menu" onClick={close} className="ground-btn flex h-12 items-center justify-center rounded-lg text-base font-bold">
            {t('book')}
          </TrackedLink>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-hairline pb-4">
            <CallLink withLabel onClick={close} className="flex min-h-11 items-center gap-2 text-sm font-bold text-ink hover:text-link" />
            {/* NEXT_PUBLIC_* is inlined at build time, so a client component
                can read it directly; the link renders nothing when unset. */}
            <WhatsAppLink number={whatsappNumber()} withLabel onClick={close} className="flex min-h-11 items-center gap-2 text-sm font-bold text-ink hover:text-link" />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-ink-muted">{t('services')}</p>
          <ul className="mt-1">
            {PILLAR_LINKS.map((p) => (
              <li key={p.id}>
                <Link href={p.href} onClick={close} className="flex min-h-11 items-center text-lg font-bold text-ink hover:text-link">{t(`pillars.${p.id}.title`)}</Link>
              </li>
            ))}
            <li><Link href={BUILD_LINK} onClick={close} className={row}>{t('build')}</Link></li>
            <li><Link href="/services" onClick={close} className={row}>{t('servicesAll')}</Link></li>
          </ul>

          <ul className="mt-4 border-t border-hairline pt-4">
            {[...PRIMARY_NAV, ...SECONDARY_NAV].map((it) => (
              <li key={it.href}>
                <Link href={it.href} onClick={close} className={row}>{t(it.key)}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
