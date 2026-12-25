import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { setCompact } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { storyOrderList } from '@/lib/stories';
import Pager from '@/ui/Pager';
import PrevNext from '@/ui/PrevNext';
import { StoryView } from '@/components/StoryView';

export default function StoryScreen() {
  const { palette, onScroll } = usePicturePage('stories');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const [index, setIndex] = useState(() => storyOrderList().findIndex(story => story.slug === slug));
  const show = (at: number) => { setCompact(false); setIndex(at); router.setParams({ slug: storyOrderList()[at].slug }); };
  const step = (to: number, name: string) => {
    const other = storyOrderList()[to];
    return other ? { name, label: other.name, onPress: () => show(to) } : undefined;
  };
  if (index < 0) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  return (
    <PicturePage palette={palette} atHead={false}>
      <TopBar back={back} />
      <Pager data={storyOrderList()} index={index} onIndex={show} keyOf={story => story.slug}
        renderPage={story => (
          <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
            <StoryView story={story} palette={palette} />
            <PrevNext before={step(storyOrderList().indexOf(story) - 1, 'القصة السابقة')} after={step(storyOrderList().indexOf(story) + 1, 'القصة التالية')} />
          </ScrollView>
        )} />
    </PicturePage>
  );
}
