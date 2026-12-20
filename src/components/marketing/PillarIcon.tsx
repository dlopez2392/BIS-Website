import { MonitorCog, ShieldCheck, Sparkles, Workflow, type LucideIcon } from 'lucide-react';
import type { FocusId } from '@/lib/home/focus';

/**
 * One mark per pillar, the same wherever the pillar is named: the home
 * page's rows, the services menu, the services page's index. A reader who
 * has seen the shield beside "Cybersecurity" once finds it again by shape.
 *
 * Decorative: the pillar's name is always beside it, in text.
 */
export const PILLAR_ICONS: Record<FocusId, LucideIcon> = {
  ai: Sparkles,
  automation: Workflow,
  it: MonitorCog,
  security: ShieldCheck,
};

export function PillarIcon({ id, size = 18, className = '' }: { id: FocusId; size?: number; className?: string }) {
  const Icon = PILLAR_ICONS[id];
  return (
    <span aria-hidden="true" className={`pillar-ic ${className}`.trim()} data-pillar-icon={id}>
      <Icon size={size} strokeWidth={1.9} />
    </span>
  );
}
