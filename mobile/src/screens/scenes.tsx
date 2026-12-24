import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { usePalette } from '@/lib/theme';
import SourceLine from '@/ui/SourceLine';
import { DarkSeaCard, darkSeaSourceList, openDarkSea } from '@/components/DarkSea';
import { RahmanCard, openRahman } from '@/components/RahmanScene';
import { UmarCard, openUmar } from '@/components/UmarScene';
import { CaliphCard } from '@/components/CaliphScene';
import { CALIPHS } from '@shared/scenes/caliphs';
import { DrawnCard, openDrawn } from '@/components/DrawnScene';
import { DRAWN_SCENES } from '@shared/scenes/drawn';
import { usePageWidth } from '@/ui/column';

const [ABU_BAKR, ...AFTER_UMAR] = CALIPHS;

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
        <View style={{ gap: 6 }}>
          <DarkSeaCard bleed palette={palette} onPress={openDarkSea} />
          <SourceLine sources={darkSeaSourceList()} palette={palette} />
        </View>
        {DRAWN_SCENES.map(scene => <DrawnCard key={scene.id} scene={scene} palette={palette} width={width} bleed onPress={() => openDrawn(scene)} sources />)}
        <RahmanCard palette={palette} width={width} bleed onPress={openRahman} sources />
        <CaliphCard caliph={ABU_BAKR} palette={palette} width={width} />
        <UmarCard palette={palette} width={width} bleed onPress={openUmar} sources />
        {AFTER_UMAR.map(caliph => <CaliphCard key={caliph.key} caliph={caliph} palette={palette} width={width} />)}
      </ScrollView>
    </View>
  );
}
