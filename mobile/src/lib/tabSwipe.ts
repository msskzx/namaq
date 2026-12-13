import { createContext, useContext } from 'react';
import { makeMutable } from 'react-native-reanimated';
import { inTurn, runWhenIdle } from './idle';
import { besideSlot, slotOf } from './tabSlide';

export * from './tabSlide';

export const tabSlide = {
  base: makeMutable(slotOf('(home)')),
  drag: makeMutable(0),
  allowed: makeMutable(false),
  held: makeMutable(false),
  touchX: makeMutable(0),
  touchY: makeMutable(0),
};

export const InTabSwipe = createContext(false);
export const useInTabSwipe = () => useContext(InTabSwipe);

export function holdTabSwipe(on: boolean) {
  'worklet';
  tabSlide.held.set(on);
}

const READY_AFTER = 1500;

export function readyBeside(tab: string, preload: (tab: string) => void) {
  const ready = (beside: string) => () => inTurn(finish => { preload(beside); finish(); });
  runWhenIdle(besideSlot(slotOf(tab)).map(ready), READY_AFTER, 'tabs: get the tabs beside ready');
}
