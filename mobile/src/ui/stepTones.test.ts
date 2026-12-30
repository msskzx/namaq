import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../lib/contrast';
import { dark, light } from '../lib/palette';
import { stepTones } from './stepTones';

describe('the line down a page of steps', () => {
  it.each([light, dark])('keeps the part still to come at 3:1 on the page (WCAG 1.4.11), and the part read further from the page than it, $scheme', palette => {
    const { left, read } = stepTones(palette);
    expect(contrastRatio(left, palette.paper)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(read, palette.paper)).toBeGreaterThan(contrastRatio(left, palette.paper) * 2);
  });
});
