import { StyleSheet, View } from 'react-native';
import { SCENE_VEIL } from '@shared/scenes/veil';
import { FadeEdge } from '@/ui/FadeCut';
import type { Palette } from '@/lib/theme';

const FADE = 80;

export default function Veil({ tone, palette, foot = false }: { tone: string; palette: Palette; foot?: boolean }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: SCENE_VEIL }]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tone }]} />
      <View style={{ position: 'absolute', ...(foot ? { bottom: '100%' } : { top: '100%' }), left: 0, right: 0, height: FADE }}><FadeEdge height={FADE} side={foot ? 'bottom' : 'top'} tone={tone} palette={palette} /></View>
    </View>
  );
}
