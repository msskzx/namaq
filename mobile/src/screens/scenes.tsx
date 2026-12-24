import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { usePalette } from '@/lib/theme';
import SceneCard from '@/components/scenes/SceneCard';
import { allScenes } from '@/lib/links';
import { usePageWidth } from '@/ui/column';

export default function ScenesScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const width = usePageWidth();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: topSpace + 4, paddingBottom: bottom + 16, gap: 24 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>مشاهد</Text>
        {allScenes().map(({ id }) => <SceneCard key={id} id={id} palette={palette} width={width} />)}
      </ScrollView>
    </View>
  );
}
