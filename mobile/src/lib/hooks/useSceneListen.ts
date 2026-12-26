import { useState } from 'react';
import { ayatOf, type Range } from '@shared/quran/recitation';
import { listen, readListening, stopListening, useListening } from '../listen';
import { ayahCounts } from '../mushaf';
import { restOfAyahShown } from '../settings';
import { useOnChange } from './useOnChange';

const inOneRun = (keys: string[]) => keys.length > 0 && ayatOf({ from: keys[0], to: keys[keys.length - 1] }, ayahCounts).join() === keys.join();

export type SceneListen = { able: boolean; playing: boolean; pointsOn: boolean; toggle: () => void };

export function useSceneListen(keys: string[], page = 0, next: string[] = []): SceneListen {
  const listening = useListening();
  const [started, setStarted] = useState<Range | null>(null);
  const [pointingPage, setPointingPage] = useState<number | null>(null);
  const playing = !!listening?.playing && listening.range === started;
  const pointsOn = playing && page === pointingPage && next.includes(listening.key);
  useOnChange([pointsOn], () => { if (pointsOn) restOfAyahShown.set(true); });
  useOnChange([keys.join()], () => {
    const now = readListening();
    if (now && now.range === started && !keys.includes(now.key)) stopListening();
  });
  return {
    able: playing || inOneRun(keys),
    playing,
    pointsOn,
    toggle: () => {
      if (playing) { stopListening(); return; }
      setPointingPage(restOfAyahShown.get() ? null : page);
      listen(keys[0], keys[keys.length - 1]);
      setStarted(readListening()?.range ?? null);
    },
  };
}
