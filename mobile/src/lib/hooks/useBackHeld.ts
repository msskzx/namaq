import { BackHandler } from 'react-native';
import { useWhileOpen } from './useWhileOpen';

export function useBackHeld(held: boolean) {
  useWhileOpen(() => {
    if (!held) return undefined;
    const holding = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => holding.remove();
  }, [held]);
}
