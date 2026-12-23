import { getTranslations } from 'next-intl/server';
import { MotionToggle } from './MotionToggle';

/** The pause button, worded. Every page that shows a scene, a pillar glyph or
 *  the river carries one: the accessibility statement promises it, and
 *  e2e/motion.spec.ts holds every page to it. */
export async function MotionControl() {
  const t = await getTranslations('home');
  return <MotionToggle play={t('motionPlay')} pause={t('motionPause')} />;
}
