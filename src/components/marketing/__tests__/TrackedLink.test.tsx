import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import type { ReactNode } from 'react';

const track = vi.fn();
vi.mock('@vercel/analytics', () => ({ track: (...args: unknown[]) => track(...args) }));
vi.mock('next/navigation', () => ({ usePathname: () => '/es/services' }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));

import { TrackedLink } from '../TrackedLink';
import { forgetCta, lastCta } from '@/lib/funnel';

beforeEach(() => { track.mockReset(); forgetCta(); });

describe('TrackedLink', () => {
  it('reports cta_click with what it is, its service and the page', () => {
    const { container } = render(<TrackedLink href="/contact" cta="service" service="ai">Talk</TrackedLink>);
    fireEvent.click(container.querySelector('a')!);
    expect(track).toHaveBeenCalledWith('cta_click', { cta: 'service', service: 'ai', path: '/es/services' });
  });

  it('leaves `service` out when there is none, rather than sending it empty', () => {
    const { container } = render(<TrackedLink href="/contact" cta="assessment">Book</TrackedLink>);
    fireEvent.click(container.querySelector('a')!);
    expect(track).toHaveBeenCalledWith('cta_click', { cta: 'assessment', path: '/es/services' });
  });

  it('is still an ordinary link to its href', () => {
    const { container } = render(<TrackedLink href="/tools/security-check" cta="first_step">Check</TrackedLink>);
    expect(container.querySelector('a')?.getAttribute('href')).toBe('/tools/security-check');
  });

  it('remembers itself as the last button pressed, with its service and page', () => {
    expect(lastCta()).toBe('direct');
    const { container } = render(<TrackedLink href="/contact" cta="problem" service="it">Talk</TrackedLink>);
    fireEvent.click(container.querySelector('a')!);
    expect(lastCta()).toBe('problem:it@/es/services');
  });

  it('runs its own onClick after counting, and passes data attributes through', () => {
    const close = vi.fn();
    const { container } = render(<TrackedLink href="/contact" cta="menu" onClick={close} data-header-book>Book</TrackedLink>);
    const a = container.querySelector('a')!;
    expect(a.hasAttribute('data-header-book')).toBe(true);
    fireEvent.click(a);
    expect(track).toHaveBeenCalledWith('cta_click', { cta: 'menu', path: '/es/services' });
    expect(close).toHaveBeenCalledTimes(1);
  });
});
