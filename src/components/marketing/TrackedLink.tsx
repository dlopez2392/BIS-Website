'use client';

import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '@vercel/analytics';
import { Link } from '@/i18n/navigation';
import { rememberCta } from '@/lib/funnel';

/**
 * Where a tracked link sits. The first three are what the link is (the
 * services page's own buttons); the rest are where it is, for the buttons
 * every page or the home page carries.
 */
export type Cta =
  | 'assessment' | 'service' | 'first_step'
  | 'header' | 'menu' | 'hero' | 'problem' | 'tool';

/**
 * A link toward a conversion that says, in Vercel Analytics, where it was
 * pressed: `cta_click` with what it was (`cta`), the service it belongs to
 * when it has one, and the page. The booking itself is counted separately
 * (`assessment_booked`, PlatformEmbed); this is the step before it, so a page
 * that sends people toward booking can be told from one that does not.
 *
 * It also remembers itself as the visitor's last button (lib/funnel.ts), so
 * the booking or form that follows can say which button led to it.
 */
export function TrackedLink({
  href, cta, service, className, children, onClick, ...rest
}: {
  href: string;
  cta: Cta;
  service?: string;
  className?: string;
  children: ReactNode;
  /** Runs after the click is counted: closing a menu, for example. */
  onClick?: () => void;
} & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'onClick' | 'className' | 'children'>) {
  const path = usePathname();
  return (
    <Link
      {...rest}
      href={href}
      className={className}
      onClick={() => {
        track('cta_click', service ? { cta, service, path } : { cta, path });
        rememberCta(service ? `${cta}:${service}` : cta, path);
        onClick?.();
      }}
    >
      {children}
    </Link>
  );
}
