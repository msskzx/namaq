import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { goTo, openPerson } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { findPerson } from '@/lib/tarajim';
import { scenesOf } from '@/lib/links';
import { PersonPage } from '@/components/PersonView';
import SceneLinkCard from '@/components/scenes/SceneLinkCard';

const PAGE_TOP = 16;
const JUMP_ROOM = 12;

export default function PersonScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const person = findPerson(slug);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  if (!person) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + PAGE_TOP, paddingBottom: bottom, gap: 18 }}>
        <PersonPage person={person} palette={palette} onPerson={open => openPerson(open)} jump={y => scroll.current?.scrollTo({ y: Math.max(0, y + PAGE_TOP - JUMP_ROOM), animated: true })} />
        {scenesOf({ person: slug }).map(id => <SceneLinkCard key={id} id={id} palette={palette} />)}
      </ScrollView>
    </View>
  );
}
