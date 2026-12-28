import { View } from 'react-native';
import { FEATURE_ICON } from '@/components/featureIcons';
import type { Palette } from '@/lib/theme';
import { CardWithRow } from '@/ui/Card';
import { usePageWidth } from '@/ui/column';
import OpenButton from '@/ui/OpenButton';
import PostHead from '@/ui/PostHead';
import { openScene } from '@/lib/ways';
import { ScenePicture, sceneOf } from './SceneCard';

export default function SceneLinkCard({ id, palette, onAt, headed = true }: { id: string; palette: Palette; onAt?: (y: number) => void; headed?: boolean }) {
  const width = usePageWidth();
  const { name, sources } = sceneOf(id);
  const open = () => openScene(id);
  return (
    <View style={{ gap: 4 }} onLayout={onAt ? event => onAt(event.nativeEvent.layout.y) : undefined}>
      {headed && <PostHead Icon={FEATURE_ICON.scenes} title="من المشاهد" palette={palette} />}
      <CardWithRow palette={palette} pad={0} clip lead={<OpenButton label={`افتح مشهد ${name}`} onPress={open} />} source={sources}>
        <View style={{ paddingBottom: 12 }}><ScenePicture id={id} palette={palette} width={width} onPress={open} /></View>
      </CardWithRow>
    </View>
  );
}
