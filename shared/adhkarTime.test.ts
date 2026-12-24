import { describe, expect, it } from 'vitest';
import { ADHKAR } from './adhkar';
import { dhikrFits, occasionsNow } from './adhkarTime';

const at = (hours: number, minutes = 0) => new Date(2026, 10, 18, hours, minutes);
const times = { fajr: at(6, 1), dhuhr: at(12, 5), asr: at(14, 22), isha: at(18, 12) };

describe('the dhikr of the hour', () => {
  it('follows the prayer times of the reader\'s place', () => {
    expect(occasionsNow(at(5, 30), times)).toEqual(['sleep']);
    expect(occasionsNow(at(6, 1), times)).toEqual(['waking', 'morning']);
    expect(occasionsNow(at(12, 30), times)).toEqual([]);
    expect(occasionsNow(at(14, 30), times)).toEqual(['evening']);
    expect(occasionsNow(at(19), times)).toEqual(['evening', 'sleep']);
  });

  it('goes by the clock without a place, or where a prayer has no time that day', () => {
    expect(occasionsNow(at(7), null)).toContain('morning');
    expect(occasionsNow(at(17), { ...times, asr: new Date(NaN) })).toEqual(['evening']);
  });

  it('keeps a morning dhikr out of the afternoon and any other dhikr in', () => {
    const afternoon = occasionsNow(at(16, 30), times);
    expect(dhikrFits({ occasions: ['morning'] }, afternoon)).toBe(false);
    expect(dhikrFits({ occasions: ['morning', 'evening'] }, afternoon)).toBe(true);
    expect(dhikrFits({ occasions: ['food'] }, afternoon)).toBe(true);
    expect(dhikrFits({ occasions: ['sleep', 'after-prayer'] }, afternoon)).toBe(true);
  });

  it('leaves something to show at every hour', () => {
    for (let hour = 0; hour < 24; hour++) expect(ADHKAR.some(item => dhikrFits(item, occasionsNow(at(hour), null)))).toBe(true);
  });
});
