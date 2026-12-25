import { useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { goTo, openPerson, personWay, replaceInTab } from '@/lib/ways';
import PageHead from '@/ui/PageHead';
import PrevNext from '@/ui/PrevNext';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { personSeal } from '@shared/titleSeals';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { findPerson, pageTitle, personOrder, sentenceName } from '@/lib/tarajim';
import { personArt } from '@/lib/personArt';
import { scenesOf } from '@/lib/links';
import { PersonPage } from '@/components/PersonView';
import SceneLinkCard from '@/components/scenes/SceneLinkCard';

const JUMP_ROOM = 12;

export default function PersonScreen() {
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const under = useRef(0);
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const person = findPerson(slug);
  const art = person ? personArt(person) : 'person';
  const { palette, onScroll, atHead } = usePicturePage(art);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  if (!person) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  const place = personOrder().findIndex(each => each.slug === slug);
  const step = (to: number, name: string) => {
    const other = personOrder()[to];
    return other ? { name, label: sentenceName(other), onPress: () => replaceInTab(personWay(other.slug)) } : undefined;
  };
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        <PageHead art={art} title={pageTitle(person)} seal={personSeal(person).seal?.written} palette={palette} />
        <View onLayout={event => { under.current = event.nativeEvent.layout.y; }}>
          <PersonPage headed person={person} palette={palette} onPerson={open => openPerson(open)} jump={y => scroll.current?.scrollTo({ y: Math.max(0, under.current + y - topSpace - JUMP_ROOM), animated: true })} />
        </View>
        {scenesOf({ person: slug }).map(id => <SceneLinkCard key={id} id={id} palette={palette} />)}
        <PrevNext before={step(place - 1, 'الترجمة السابقة')} after={step(place + 1, 'الترجمة التالية')} />
      </ScrollView>
    </PicturePage>
  );
}
