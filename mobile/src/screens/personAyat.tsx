import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import { usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, ofName } from '@/lib/tarajim';
import { useLinked } from '@/lib/linksOff';
import { AyahCard, personAyat, personNames, useJumpTo } from '@/components/tarajim/PersonAyat';

export default function PersonAyatScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const linked = useLinked();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { slug = '', at } = useLocalSearchParams<{ slug?: string; at?: string }>();
  const person = findPerson(slug);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  const jump = useJumpTo(at, y => scroll.current?.scrollTo({ y, animated: false }));
  const shown = person && personAyat(person);
  const names = person ? personNames(person) : [];
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} onScrollBeginDrag={jump.leave} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 20 }}>
        {person && shown && <PageTitle text={`${shown.title.replace(/ فيه$| فيها$/, ' في')} ${ofName(person)}`} />}
        {shown?.items.map(item => (
          <View key={[item.told?.story.slug, ...item.keys].join(' ')} onLayout={event => jump.placed(item.keys[0])(event.nativeEvent.layout.y)}>
            <AyahCard item={item} names={names} palette={palette} linked={linked} mark={shown.revealedMark(item)} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
