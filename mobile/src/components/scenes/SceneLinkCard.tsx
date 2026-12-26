import { View } from 'react-native';
import { FEATURE_ICON } from '@/components/featureIcons';
import type { Palette } from '@/lib/theme';
import { CardWithRow } from '@/ui/Card';
import { usePageWidth } from '@/ui/column';
import OpenButton from '@/ui/OpenButton';
import PostHead from '@/ui/PostHead';
import { openScene } from '@/lib/ways';
import PictureName from './PictureName';
import { sceneOf } from './SceneCard';

export default function SceneLinkCard({ id, palette, onAt }: { id: string; palette: Palette; onAt?: (y: number) => void }) {
  const width = usePageWidth();
  const { name, title, sources, card } = sceneOf(id);
  const open = () => openScene(id);
  return (
    <View style={{ gap: 4 }} onLayout={onAt ? event => onAt(event.nativeEvent.layout.y) : undefined}>
      <PostHead Icon={FEATURE_ICON.scenes} title="من المشاهد" palette={palette} />
      <CardWithRow palette={palette} pad={0} clip lead={<OpenButton label={`افتح مشهد ${name}`} onPress={open} />} source={sources}>
        <View style={{ paddingBottom: 12 }}><PictureName name={title}>{card({ palette, width, bleed: true, onPress: open })}</PictureName></View>
      </CardWithRow>
    </View>
  );
}
