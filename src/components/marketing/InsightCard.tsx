import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import type { ArtProps } from '@/lib/art';

export function InsightCard({
  href, category, title, date, minReadLabel, plate,
}: { href: string; category: string; title: string; date?: string; minReadLabel?: string; plate?: ArtProps }) {
  const meta = [date, minReadLabel].filter(Boolean).join(' · ');
  return (
    <Link href={href} className="group flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface-alt transition hover:border-primary">
      {plate && (
        // The article's own plate, decorative: the card says what it is in text.
        <span aria-hidden="true" className="block aspect-[5/2] overflow-hidden bg-[#0b0a18]">
          <Image
            {...plate}
            alt=""
            sizes="(min-width: 768px) 23rem, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
          />
        </span>
      )}
      <div className="p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">{category}</p>
        <h3 className="mt-3 text-lg font-bold text-ink group-hover:text-link">{title}</h3>
        {meta && <p className="mt-3 text-xs text-ink-muted">{meta}</p>}
      </div>
    </Link>
  );
}
