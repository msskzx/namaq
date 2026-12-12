import { createContext, useContext } from 'react';
import { makeMutable } from 'react-native-reanimated';
import { slotOf } from './tabSlide';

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
