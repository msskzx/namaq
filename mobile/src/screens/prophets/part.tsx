import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { toldPage } from '@shared/quran/prophets/told';
import { back } from '@/lib/ways';
import { ProphetPartView, storyPart, storyPartHead } from '@/components/prophets/ProphetPage';

export default function ProphetPartScreen() {
  const bottom = useTabBarSpace();
  const { slug = '', part: asked = '' } = useLocalSearchParams<{ slug?: string; part?: string }>();
  const told = toldPage(slug);
  const part = storyPart(asked);
  const head = told && part ? storyPartHead(told.prophet, part) : undefined;
  const { palette, onScroll, atHead } = usePicturePage(head?.art ?? 'prophets');
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        {head ? <PageHead art={head.art} title={head.title} sub={head.sub} palette={palette} /> : null}
        {told && part ? <ProphetPartView {...told} part={part} palette={palette} /> : null}
      </ScrollView>
    </PicturePage>
  );
}
