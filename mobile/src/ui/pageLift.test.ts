import { describe, expect, it } from 'vitest';
import { liftFor } from './pageLift';

const CEILING = 60, SHEET = 400;

describe('how far the page moves up for a sheet over it', () => {
  it('stays still when the ayah is already above the sheet', () => {
    expect(liftFor({ top: 100, bottom: 200, at: 150 }, CEILING, SHEET)).toBe(0);
  });

  it('brings a low ayah wholly above the sheet, its first line still under the clock', () => {
    const ayah = { top: 600, bottom: 800, at: 650 };
    const up = liftFor(ayah, CEILING, SHEET);
    expect(ayah.bottom - up).toBeLessThan(SHEET);
    expect(ayah.top - up).toBeGreaterThan(CEILING);
  });

  it('starts an ayah taller than the room at its first line', () => {
    const ayah = { top: 300, bottom: 900, at: 350 };
    const up = liftFor(ayah, CEILING, SHEET);
    expect(ayah.top - up).toBeGreaterThan(CEILING);
    expect(ayah.top - up).toBeLessThan(CEILING + 40);
  });

  it('never lifts the page past its own end', () => {
    expect(liftFor({ top: 900, bottom: 1300, at: 900 }, CEILING, SHEET, 500)).toBe(500);
  });

  it('keeps the held line above the sheet when the ayah fills the page', () => {
    const ayah = { top: 100, bottom: 900, at: 850 };
    expect(ayah.at - liftFor(ayah, CEILING, SHEET)).toBeLessThan(SHEET);
  });
});
