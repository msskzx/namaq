import { useId } from 'react';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useIsFocused } from 'expo-router';
import { reportError } from '@shared/errors';
import { useWhileOpen } from './useWhileOpen';

export function useAwakeWhileFocused(tag: string) {
  const focused = useIsFocused();
  const own = `${tag}:${useId()}`;
  useWhileOpen(() => {
    if (!focused) return;
    activateKeepAwakeAsync(own).catch(error => reportError('keep awake: on', error));
    return () => { deactivateKeepAwake(own).catch(error => reportError('keep awake: off', error)); };
  }, [focused, own]);
}
