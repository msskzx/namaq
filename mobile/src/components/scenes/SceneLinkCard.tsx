import { View } from 'react-native';
import { drawnScene } from '@shared/scenes/drawn';
import { FEATURE_ICON } from '@/components/featureIcons';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { CardWithRow } from '@/ui/Card';
import { usePageWidth } from '@/ui/column';
import OpenButton from '@/ui/OpenButton';
import PostHead from '@/ui/PostHead';
import { openScene } from '@/lib/ways';
import { sceneOf } from './SceneCard';

export default function SceneLinkCard({ id, palette, onAt }: { id: string; palette: Palette; onAt?: (y: number) => void }) {
  const width = usePageWidth() - 2 * PAGE_GUTTER;
  const { name, sources, card } = sceneOf(id);
  const open = () => openScene(id);
  return (
    <View style={{ gap: 4 }} onLayout={onAt ? event => onAt(event.nativeEvent.layout.y) : undefined}>
      <PostHead Icon={FEATURE_ICON.scenes} title="من المشاهد" sub={drawnScene(id) ? undefined : name} palette={palette} />
      <CardWithRow palette={palette} pad={0} clip lead={<OpenButton label={`افتح مشهد ${name}`} onPress={open} />} source={sources}>
        <View style={{ paddingBottom: 12 }}>{card({ palette, width, bleed: true, onPress: open })}</View>
      </CardWithRow>
    </View>
  );
}
