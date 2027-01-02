import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, ofName } from '@/lib/tarajim';
import { useLinked } from '@/lib/linksOff';
import { personAyat } from '@/lib/personAyat';
import { AyahCard, personNames, useJumpTo } from '@/components/tarajim/PersonAyat';
import { personLine } from '@/lib/sectionLines';

export default function PersonAyatScreen() {
  const { palette, onScroll, atHead } = usePicturePage('person');
  const bottom = useTabBarSpace();
  const linked = useLinked();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { slug = '', at } = useLocalSearchParams<{ slug?: string; at?: string }>();
  const person = findPerson(slug);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  const jump = useJumpTo(at, y => scroll.current?.scrollTo({ y, animated: false }));
  const shown = person && personAyat(person);
  const names = person ? personNames(person) : [];
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} onScrollBeginDrag={jump.leave} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 28 }}>
        {person && shown && <PageHead art="person" title={`${shown.title.replace(/ فيه$| فيها$/, ' في')} ${ofName(person)}`} line={personLine('ayat', person)} palette={palette} />}
        {shown?.items.map(item => (
          <View key={[item.told?.story.slug, ...item.keys].join(' ')} onLayout={event => jump.placed(item.keys[0])(event.nativeEvent.layout.y)}>
            <AyahCard item={item} names={names} palette={palette} linked={linked} mark={shown.revealedMark(item)} />
          </View>
        ))}
      </ScrollView>
    </PicturePage>
  );
}
