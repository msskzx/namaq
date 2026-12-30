import type { AdhkarOccasion } from './adhkar';
import type { PrayerDay } from './prayer';

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
type Times = Pick<PrayerDay, (typeof PRAYERS)[number]>;
const HOURS_WITHOUT_PLACE: Record<keyof Times, number> = { fajr: 5, dhuhr: 12, asr: 16, maghrib: 18, isha: 20 };
const TIMED: readonly AdhkarOccasion[] = ['waking', 'morning', 'evening', 'sleep'];

const reachedBy = (now: Date, times: Times | null) => (prayer: keyof Times) => {
  const at = times?.[prayer].getTime();
  return at === undefined || Number.isNaN(at) ? now.getHours() >= HOURS_WITHOUT_PLACE[prayer] : now.getTime() >= at;
};

export const lastPrayer = (now: Date, times: Times | null): keyof Times => PRAYERS.findLast(reachedBy(now, times)) ?? 'isha';

export function occasionsNow(now: Date, times: Times | null): readonly AdhkarOccasion[] {
  const reached = reachedBy(now, times);
  if (!reached('fajr')) return ['sleep'];
  if (!reached('dhuhr')) return ['waking', 'morning'];
  if (!reached('asr')) return [];
  return reached('isha') ? ['evening', 'sleep'] : ['evening'];
}

export const occasionToSay = (occasions: readonly AdhkarOccasion[], now: readonly AdhkarOccasion[]) =>
  occasions.find(occasion => now.includes(occasion)) ?? occasions.find(occasion => !TIMED.includes(occasion)) ?? occasions[0];

export const dhikrFits = ({ occasions }: { occasions: readonly AdhkarOccasion[] }, now: readonly AdhkarOccasion[]) =>
  occasions.some(occasion => !TIMED.includes(occasion) || now.includes(occasion));
