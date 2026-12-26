import { useEffect, useState } from 'react';
import { useIsFocused } from 'expo-router';
import { SceneSound, type SoundPart } from '../sceneSound';
import { useAppActive } from './useAppActive';

export function useSceneSound(source: number, parts: readonly SoundPart[], page: number, loud: boolean) {
  const focused = useIsFocused();
  const active = useAppActive();
  const [sound] = useState(() => new SceneSound(source, parts));
  useEffect(() => () => sound.release(), [sound]);
  useEffect(() => sound.hear(loud), [loud, sound]);
  useEffect(() => {
    if (!focused) sound.release();
    else if (active) sound.show(page);
    else sound.pause();
  }, [page, focused, active, sound]);
}
