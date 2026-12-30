import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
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

export default function PersonScreen() {
  const bottom = useTabBarSpace();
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
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        <PageHead art={art} title={pageTitle(person)} seal={personSeal(person).seal.written} palette={palette} />
        <PersonPage headed person={person} palette={palette} onPerson={open => openPerson(open)} />
        {scenesOf({ person: slug }).map((id, i) => <SceneLinkCard key={id} id={id} palette={palette} headed={i === 0} />)}
        <PrevNext before={step(place - 1, 'الترجمة السابقة')} after={step(place + 1, 'الترجمة التالية')} />
      </ScrollView>
    </PicturePage>
  );
}
