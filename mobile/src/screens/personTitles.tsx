import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { titleEntries } from '@shared/titlePage';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, sentenceName, titlesHeading } from '@/lib/tarajim';
import TitleEntryCard from '@/components/tarajim/TitleEntryCard';
import { useJumpTo } from '@/components/tarajim/PersonAyat';
import { personLine } from '@/lib/sectionLines';

export default function PersonTitlesScreen() {
  const { palette, onScroll, atHead } = usePicturePage('titles');
  const bottom = useTabBarSpace();
  const { slug = '', at } = useLocalSearchParams<{ slug?: string; at?: string }>();
  const person = findPerson(slug);
  const entries = person ? titleEntries(person) : [];
  const holder = entries.findIndex(({ names }) => names.some(name => name.key === at));
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const jump = useJumpTo(holder > 0 ? String(holder) : undefined, y => scroll.current?.scrollTo({ y, animated: false }));
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} onScrollBeginDrag={jump.leave} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 28 }}>
        {person && <PageHead art="titles" title={titlesHeading(person)} line={personLine('titles', person)} sub={sentenceName(person)} palette={palette} />}
        {entries.map((entry, i) => (
          <View key={i} onLayout={event => jump.placed(String(i))(event.nativeEvent.layout.y)}>
            <TitleEntryCard entry={entry} palette={palette} />
          </View>
        ))}
      </ScrollView>
    </PicturePage>
  );
}
