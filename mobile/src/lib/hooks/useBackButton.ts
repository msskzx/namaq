import { useCallback, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect } from 'expo-router';

export function useBackButton(onBack: () => void) {
  const latest = useRef(onBack);
  useEffect(() => { latest.current = onBack; });
  useFocusEffect(useCallback(() => {
    const held = BackHandler.addEventListener('hardwareBackPress', () => { latest.current(); return true; });
    return () => held.remove();
  }, []));
}
