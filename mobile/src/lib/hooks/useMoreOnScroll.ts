import { useRef, useState } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useAdjustOn } from './useAdjustOn';
import { useLater } from './useLater';
import { useLatest } from './useLatest';
import { useOnChange } from './useOnChange';

export const FIRST_ROWS = 40;
const SCREENS_AHEAD = 2;
const LAID_AFTER = 60;

type Place = Pick<NativeScrollEvent, 'contentOffset' | 'contentSize' | 'layoutMeasurement'>;

const nearEnd = ({ contentOffset, contentSize, layoutMeasurement }: Place, ahead: number) =>
  contentSize.height - contentOffset.y - layoutMeasurement.height < layoutMeasurement.height * ahead;

export function useMoreOnScroll(total: number, list: string, { first = FIRST_ROWS, open = true, ahead = SCREENS_AHEAD }: { first?: number; open?: boolean; ahead?: number } = {}) {
  const [shown, setShown] = useState(first);
  useAdjustOn([list], () => setShown(first));
  const later = useLater();
  const place = useRef<Place>({ contentOffset: { x: 0, y: 0 }, contentSize: { width: 0, height: 0 }, layoutMeasurement: { width: 0, height: 0 } });
  const grow = useLatest(() => {
    if (open && shown < total && place.current.layoutMeasurement.height > 0 && nearEnd(place.current, ahead)) setShown(shown + first);
  });
  const look = () => later.after(LAID_AFTER, () => grow.current());
  useOnChange([shown, open, total, list], look);
  return {
    shown,
    onScroll: ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      place.current = nativeEvent;
      grow.current();
    },
    onLayout: ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
      place.current = { ...place.current, layoutMeasurement: layout };
      look();
    },
    onContentSizeChange: (width: number, height: number) => {
      place.current = { ...place.current, contentSize: { width, height } };
      look();
    },
  };
}
