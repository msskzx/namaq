import { describe, expect, it } from 'vitest';
import { contrastRatio, over } from '../lib/contrast';
import { dark, light } from '../lib/palette';
import { progressTones } from './progressTones';

describe('a progress bar', () => {
  it.each([light, dark])('sets its filled part apart from the empty track and the card at 3:1 (WCAG 1.4.11), $scheme', palette => {
    const { track, fill } = progressTones(palette);
    expect(contrastRatio(fill, over(track, palette.card))).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(fill, palette.card)).toBeGreaterThanOrEqual(3);
  });
});
