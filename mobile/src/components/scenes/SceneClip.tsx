import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { VideoView } from 'expo-video';
import { useSceneClip } from '@/lib/hooks/useSceneClip';
import type { ClipStop, SceneAssets } from '@/lib/scenePlayer';
import { sceneSounds } from '@/lib/settings';

export default function SceneClip({ assets, stops, page }: { assets: SceneAssets; stops: readonly ClipStop[]; page: number }) {
  const [loud] = sceneSounds.use();
  const [seen, setSeen] = useState(false);
  const player = useSceneClip(assets, stops, page, loud);
  return <VideoView player={player} style={[StyleSheet.absoluteFill, { opacity: seen ? 1 : 0 }]} contentFit="cover" nativeControls={false} allowsPictureInPicture={false}
    accessible={false} pointerEvents="none" onFirstFrameRender={() => setSeen(true)} />;
}
