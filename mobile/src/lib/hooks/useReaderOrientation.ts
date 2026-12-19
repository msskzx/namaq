import { useCallback } from 'react';
import { Dimensions, Platform } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useFocusEffect } from 'expo-router';
import { isTablet } from '../../ui/column';
import { reportError } from '@shared/errors';

let holders = 0;
let pending: number | undefined;

export const readerHoldsOrientation = () => holders > 0;

const lock = (to: ScreenOrientation.OrientationLock) =>
  void ScreenOrientation.lockAsync(to).catch(error => reportError('reader: orientation', error));

const lockPortraitSoon = () => {
  if (pending !== undefined) cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    pending = undefined;
    if (holders === 0) lock(ScreenOrientation.OrientationLock.PORTRAIT_UP);
  });
};

export function useReaderOrientation() {
  useFocusEffect(useCallback(() => {
    const { width, height } = Dimensions.get('screen');
    if (Platform.OS === 'web' || isTablet(width, height)) return;
    holders += 1;
    if (holders === 1) lock(ScreenOrientation.OrientationLock.DEFAULT);
    return () => {
      holders -= 1;
      if (holders === 0) lockPortraitSoon();
    };
  }, []));
}
