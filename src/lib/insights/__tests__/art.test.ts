import { describe, expect, it } from 'vitest';
import { allSlugs } from '../index';
import { INSIGHT_ART } from '../art';
import { hasArt } from '@/lib/art';

describe('insight artwork', () => {
  it('gives every article its own plate, and the plate is on disk', () => {
    expect(Object.keys(INSIGHT_ART).sort()).toEqual(allSlugs());
    const plates = Object.values(INSIGHT_ART);
    expect(new Set(plates).size).toBe(plates.length);
    for (const plate of plates) expect(hasArt(plate), plate).toBe(true);
  });
});
