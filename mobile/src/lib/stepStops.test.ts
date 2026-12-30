import { expect, it } from 'vitest';
import { stepStops } from './stepStops';

it('lets every line of a hadith taller than the screen be read between two stops', () => {
  const screen = 900, kept = 80;
  const stretches = [{ top: 0, height: 900 }, { top: 900, height: 3000 }, { top: 3900, height: 900 }];
  const stops = stepStops(stretches, screen, kept);
  for (const { top, height } of stretches) {
    expect(stops).toContain(top);
    expect(stops).toContain(top + height - screen);
  }
  stops.slice(1).forEach((stop, i) => {
    expect(stop).toBeGreaterThan(stops[i]);
    expect(stop - stops[i]).toBeLessThanOrEqual(screen);
  });
});
