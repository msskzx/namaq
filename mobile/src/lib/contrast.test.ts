import { describe, expect, it } from 'vitest';
import { contrastRatio, deltaE2000, over, toLab, type Lab } from './contrast';

describe('the WCAG contrast ratio', () => {
  it('runs from 1, a colour on itself, to 21, black on white', () => {
    expect(contrastRatio('#808080', '#808080')).toBe(1);
    expect(contrastRatio('#000000', '#ffffff')).toBe(21);
    expect(contrastRatio('#ffffff', '#000000')).toBe(21);
  });

  it('puts #767676, the darkest grey known to pass on white, just above 4.5 and #777777 just below', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    expect(contrastRatio('#777777', '#ffffff')).toBeLessThan(4.5);
  });

  it('measures a see-through colour only after it is laid over its background', () => {
    expect(() => contrastRatio('#00000080', '#ffffff')).toThrow();
    expect(over('#00000080', '#ffffff')).toBe('#7f7f7f');
    expect(over('#123456', '#ffffff')).toBe('#123456');
    expect(over('#12345600', '#abcdef')).toBe('#abcdef');
  });
});

describe('the CIEDE2000 colour difference', () => {
  const SHARMA_2005: [Lab, Lab, number][] = [
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, 0, 0], [50, -1, 2], 2.3669],
    [[50, 2.5, 0], [73, 25, -18], 27.1492],
    [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
    [[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082],
  ];

  it('matches the published test pairs of Sharma, Wu and Dalal (2005)', () => {
    for (const [one, two, expected] of SHARMA_2005) {
      expect(deltaE2000(one, two)).toBeCloseTo(expected, 4);
      expect(deltaE2000(two, one)).toBeCloseTo(expected, 4);
    }
  });

  it('reads white as L* 100 with no tint and black as L* 0', () => {
    const [white, black] = [toLab('#ffffff'), toLab('#000000')];
    expect(white[0]).toBeCloseTo(100, 3);
    expect(Math.abs(white[1]) + Math.abs(white[2])).toBeLessThan(0.01);
    expect(black).toEqual([0, 0, 0]);
  });
});
