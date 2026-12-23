import { useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useAdjustOn } from './useAdjustOn';

export const FIRST_ROWS = 40;
const SCREENS_AHEAD = 2;

export const nearEnd = ({ contentOffset, contentSize, layoutMeasurement }: Pick<NativeScrollEvent, 'contentOffset' | 'contentSize' | 'layoutMeasurement'>) =>
  contentSize.height - contentOffset.y - layoutMeasurement.height < layoutMeasurement.height * SCREENS_AHEAD;

export function useMoreOnScroll(total: number, list: string) {
  const [shown, setShown] = useState(FIRST_ROWS);
  useAdjustOn([list], () => setShown(FIRST_ROWS));
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (shown < total && nearEnd(event.nativeEvent)) setShown(shown + FIRST_ROWS);
  };
  return { shown, onScroll };
}
