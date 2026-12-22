import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { usePalette } from '@/lib/theme';
import { setCompact, useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { storyOrderList } from '@/lib/stories';
import Pager from '@/ui/Pager';
import { StoryView } from '@/components/StoryView';

export default function StoryScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const [index, setIndex] = useState(() => storyOrderList().findIndex(story => story.slug === slug));
  if (index < 0) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <Pager data={storyOrderList()} index={index} onIndex={at => { setCompact(false); setIndex(at); router.setParams({ slug: storyOrderList()[at].slug }); }} keyOf={story => story.slug}
        renderPage={story => (
          <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
            <StoryView story={story} palette={palette} />
          </ScrollView>
        )} />
    </View>
  );
}
