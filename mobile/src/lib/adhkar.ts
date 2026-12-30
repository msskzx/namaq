import { useSyncExternalStore } from 'react';
import { dhikrTarget, type AdhkarOccasion, type Dhikr } from '@shared/adhkar';
import { countsOnDay, localDay, saidCount, saidDone, saidKey, sayOnce, type SaidToday } from '@shared/adhkarCount';
import { lastPrayer, occasionsNow } from '@shared/adhkarTime';
import { buzz, feelAnswer } from './haptics';
import { timesFor, useMinute } from './prayer';
import { adhkarSaid, prayerPlace, prayerSettings, utilityView } from './settings';
import { goTo } from './ways';

let place: AdhkarOccasion | null = null;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const get = () => place;

export function showAdhkar(occasion: AdhkarOccasion | null) {
  place = occasion;
  listeners.forEach(listener => listener());
}

export const useAdhkarPlace = () => useSyncExternalStore(subscribe, get, get);

export function openAdhkar(occasion: AdhkarOccasion | null) {
  showAdhkar(occasion);
  utilityView.set('adhkar');
  goTo('/utilities');
}

export function openDhikr(occasion: AdhkarOccasion, id: string) {
  goTo({ pathname: '/dhikr', params: { occasion, id } });
}

export const openDhikrDetails = (occasion: AdhkarOccasion, id: string) => goTo({ pathname: '/dhikr-details', params: { occasion, id } });

function timesNow(now: Date) {
  const place = prayerPlace.get();
  return place ? timesFor(place, now, prayerSettings.get()) : null;
}

export function useSaidToday(): [SaidToday['counts'], (key: string, of: number | null) => void] {
  const [saved] = adhkarSaid.use();
  const now = useMinute();
  const say = (key: string, of: number | null) => {
    const today = localDay(new Date());
    const prayer = lastPrayer(new Date(), timesNow(new Date()));
    adhkarSaid.set({ day: today, counts: sayOnce(countsOnDay(adhkarSaid.get(), today, prayer), key, of, prayer) });
  };
  return [countsOnDay(saved, localDay(now), lastPrayer(now, timesNow(now))), say];
}

export function useDhikrCounter() {
  const [counts, say] = useSaidToday();
  const tap = (occasion: AdhkarOccasion, item: Dhikr) => {
    const key = saidKey(occasion, item.id);
    if (saidDone(counts, key)) return false;
    const target = dhikrTarget(item);
    const finished = saidCount(counts, key) + 1 >= target;
    if (finished) feelAnswer(true);
    else buzz();
    say(key, target);
    return finished;
  };
  const reset = (occasion: AdhkarOccasion, item: Dhikr) => say(saidKey(occasion, item.id), null);
  return { counts, tap, reset };
}

export const adhkarNow = (now = new Date()) => occasionsNow(now, timesNow(now));
