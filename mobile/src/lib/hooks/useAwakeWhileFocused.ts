import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useIsFocused } from 'expo-router';
import { reportError } from '@shared/errors';
import { useWhileOpen } from './useWhileOpen';

export function useAwakeWhileFocused(tag: string) {
  const focused = useIsFocused();
  useWhileOpen(() => {
    if (!focused) return;
    activateKeepAwakeAsync(tag).catch(error => reportError('keep awake: on', error));
    return () => { deactivateKeepAwake(tag).catch(error => reportError('keep awake: off', error)); };
  }, [focused, tag]);
}
