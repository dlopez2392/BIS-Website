import type { ArtSlotName } from '@/lib/art';

/**
 * The Señal plate each article opens on, and its card shows in the list. One
 * plate per article, never two alike, so a reader who saw the card knows the
 * page (pinned in __tests__/art.test.ts, which also fails a new article that
 * has not been given one).
 */
export const INSIGHT_ART: Record<string, ArtSlotName> = {
  'before-you-buy-an-ai-scheduler': 'indMedical',
  'bilingual-by-design': 'headerWork',
  'find-your-first-hour-back': 'indAgriculture',
  'hiring-it-support-in-the-valley': 'cityMcallen',
  'the-call-after-five': 'indTrades',
  'the-paperwork-tax': 'indLogistics',
  'we-answer-our-own-phone': 'serviceAi',
  'what-ai-actually-costs': 'headerIndustries',
  'what-your-website-says-first': 'serviceWeb',
  'where-your-data-goes': 'cityHarlingen',
  'who-holds-the-keys': 'indLegal',
};
