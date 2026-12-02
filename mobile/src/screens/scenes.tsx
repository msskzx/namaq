import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { usePalette } from '@/lib/theme';
import { useTabRetap } from '@/lib/tabRetap';
import SourceLine from '@/ui/SourceLine';
import { DarkSeaCard, darkSeaSourceList, openDarkSea } from '@/components/DarkSea';
import { RahmanCard, openRahman } from '@/components/RahmanScene';
import { usePageWidth } from '@/ui/column';

export default function ScenesScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const onScroll = useShrinkOnScroll();
  const width = usePageWidth();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('scenes', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: bottom + 16, gap: 24 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>مشاهد</Text>
        <View style={{ gap: 6 }}>
          <DarkSeaCard cover palette={palette} onPress={openDarkSea} />
          <SourceLine sources={darkSeaSourceList()} palette={palette} />
        </View>
        <RahmanCard palette={palette} width={Math.min(width - 32, 440)} onPress={openRahman} sources />
      </ScrollView>
    </View>
  );
}
