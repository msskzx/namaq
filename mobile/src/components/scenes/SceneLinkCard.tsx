import { View } from 'react-native';
import { FEATURE_ICON } from '@/components/featureIcons';
import type { Palette } from '@/lib/theme';
import { usePageWidth } from '@/ui/column';
import PostHead from '@/ui/PostHead';
import SceneCard from './SceneCard';

export default function SceneLinkCard({ id, palette, onAt, headed = true }: { id: string; palette: Palette; onAt?: (y: number) => void; headed?: boolean }) {
  const width = usePageWidth();
  return (
    <View style={{ gap: 4 }} onLayout={onAt ? event => onAt(event.nativeEvent.layout.y) : undefined}>
      {headed && <PostHead Icon={FEATURE_ICON.scenes} title="من المشاهد" palette={palette} />}
      <SceneCard id={id} palette={palette} width={width} />
    </View>
  );
}
