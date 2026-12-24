import type { AdhkarOccasion } from './adhkar';
import type { PrayerDay } from './prayer';

type Times = Pick<PrayerDay, 'fajr' | 'dhuhr' | 'asr' | 'isha'>;
const HOURS_WITHOUT_PLACE: Record<keyof Times, number> = { fajr: 5, dhuhr: 12, asr: 16, isha: 20 };
const TIMED: readonly AdhkarOccasion[] = ['waking', 'morning', 'evening', 'sleep'];

export function occasionsNow(now: Date, times: Times | null): readonly AdhkarOccasion[] {
  const reached = (prayer: keyof Times) => {
    const at = times?.[prayer].getTime();
    return at === undefined || Number.isNaN(at) ? now.getHours() >= HOURS_WITHOUT_PLACE[prayer] : now.getTime() >= at;
  };
  if (!reached('fajr')) return ['sleep'];
  if (!reached('dhuhr')) return ['waking', 'morning'];
  if (!reached('asr')) return [];
  return reached('isha') ? ['evening', 'sleep'] : ['evening'];
}

export const dhikrFits = ({ occasions }: { occasions: readonly AdhkarOccasion[] }, now: readonly AdhkarOccasion[]) =>
  occasions.some(occasion => !TIMED.includes(occasion) || now.includes(occasion));
