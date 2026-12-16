import { describe, expect, it } from 'vitest';
import shipped from './rahmanSizes.json';
import { rahmanFingerprint } from '../../scripts/rahmanFingerprint.mjs';
import { rahmanPlaces, rahmanSections } from '@shared/quran/scenes/rahman';
import { rahmanHadithParts } from '@shared/quran/scenes/rahmanText';
import { words } from './words';

describe('the Rahman page heights the app ships', () => {
  it('were measured from the scene as it is drawn now (else run `npm run rahman-sizes` in mobile/ )', () => {
    expect(shipped.fingerprint).toBe(rahmanFingerprint());
    expect(Object.values(shipped.heights).every(height => height > 0)).toBe(true);
  });

  it('hold one height for each block of the scene, no more and no fewer', () => {
    const sections = rahmanSections(rahmanPlaces(words).map(place => place.key), rahmanHadithParts);
    const keys = sections.flatMap((section, s) => section.blocks.map((_, i) => `${s}/${i}`));
    expect(Object.keys(shipped.heights).sort()).toEqual(keys.sort());
  });
});
