import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import SectionBar from '@/ui/SectionBar';
import Empty from '@/ui/Empty';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { usePalette } from '@/lib/theme';
import { useTabRetap } from '@/lib/tabRetap';
import StoryCard from '@/components/prophets/StoryCard';
import GameCard from '@/components/play/GameCard';
import SceneCard from '@/components/scenes/SceneCard';
import { heldSections, shownItems, type SceneSection } from '@/lib/scenes';
import { usePageWidth } from '@/ui/column';

const ALL = 'الكل';

export default function ScenesScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const width = usePageWidth();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('scenes', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<SceneSection>();
  const shown = useMemo(() => shownItems(query, section), [query, section]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في المشاهد', label: 'ابحث في المشاهد' }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: topSpace + 16, paddingBottom: bottom + 16, gap: 24 }}>
        <SectionBar titles={[ALL, ...heldSections().map(({ name }) => name)]} on={heldSections().find(({ id }) => id === section)?.name ?? ALL} label="أقسام المشاهد" palette={palette}
          onPress={title => setSection(heldSections().find(({ name }) => name === title)?.id)} />
        {shown.length === 0 && <Empty text="لا مشهد بهذه الكلمات" palette={palette} />}
        {shown.map(item => ('scene' in item ? <SceneCard key={item.scene} id={item.scene} palette={palette} width={width} />
          : 'game' in item ? <GameCard key={`game-${item.game}`} id={item.game} palette={palette} width={width} />
          : <StoryCard key={`prophet-${item.prophet}`} slug={item.prophet} palette={palette} width={width} />))}
      </ScrollView>
    </View>
  );
}
