import { useEffect, useState } from 'react';
import { useIsFocused } from 'expo-router';
import { ScenePlayer, type ClipStop, type SceneAssets } from '../scenePlayer';
import { useAppActive } from './useAppActive';

export function useSceneClip(assets: SceneAssets, stops: readonly ClipStop[], page: number, loud: boolean) {
  const focused = useIsFocused();
  const running = useAppActive() && focused;
  const [scene] = useState(() => new ScenePlayer(assets, stops));
  useEffect(() => () => scene.release(), [scene]);
  useEffect(() => scene.hear(loud), [loud, scene]);
  useEffect(() => {
    if (running) scene.show(page);
    else scene.pause();
  }, [page, running, scene]);
  return scene.video;
}
