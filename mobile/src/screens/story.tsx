import { useRef, useState, type ComponentProps, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PicturePage, { usePageScroll, usePicturePage } from '@/ui/PicturePage';
import { setCompact } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { storyOrderList } from '@/lib/stories';
import Pager from '@/ui/Pager';
import PrevNext from '@/ui/PrevNext';
import { useStepDone } from '@/lib/hooks/useStepDone';
import { StoryView } from '@/components/StoryView';
import type { AppStory } from '@shared/stories/story';
import type { Palette } from '@/lib/theme';

function StoryPage({ story, palette, pages, before, after }: { story: AppStory; palette: Palette; pages: ReturnType<typeof usePicturePage>['pages'] } & ComponentProps<typeof PrevNext>) {
  const bottom = useTabBarSpace();
  const onScroll = usePageScroll(pages, story.slug);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  return (
    <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 14 }}>
      <StoryView story={story} palette={palette} toTop={() => scroll.current?.scrollTo({ y: 0, animated: false })} />
      <PrevNext before={before} after={after} />
    </ScrollView>
  );
}

export default function StoryScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const { palette, pages, atHead } = usePicturePage('stories', slug);
  const [index, setIndex] = useState(() => storyOrderList().findIndex(story => story.slug === slug));
  useStepDone('story', index >= 0);
  const show = (at: number) => { setCompact(false); setIndex(at); router.setParams({ slug: storyOrderList()[at].slug }); };
  const step = (to: number, name: string) => {
    const other = storyOrderList()[to];
    return other ? { name, label: other.name, onPress: () => show(to) } : undefined;
  };
  if (index < 0) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <Pager data={storyOrderList()} index={index} onIndex={show} keyOf={story => story.slug}
        renderPage={story => (
          <StoryPage story={story} palette={palette} pages={pages}
            before={step(storyOrderList().indexOf(story) - 1, 'القصة السابقة')} after={step(storyOrderList().indexOf(story) + 1, 'القصة التالية')} />
        )} />
    </PicturePage>
  );
}
