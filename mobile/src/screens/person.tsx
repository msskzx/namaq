import { memo, useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { AppPerson } from '@shared/tarajim';
import { personSeal } from '@shared/titleSeals';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import Pager from '@/ui/Pager';
import PrevNext from '@/ui/PrevNext';
import PicturePage, { usePageScroll, usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { setCompact } from '@/lib/chrome';
import { scenesOf } from '@/lib/links';
import { personArt } from '@/lib/personArt';
import { findPerson, pageTitle, peopleAmong, personOrder, sentenceName, type Among } from '@/lib/tarajim';
import { ForcePalette, onPicture, usePalette, type Palette } from '@/lib/theme';
import { goTo, openPerson } from '@/lib/ways';
import { useStepDone } from '@/lib/hooks/useStepDone';
import { PersonPage } from '@/components/PersonView';
import SceneLinkCard from '@/components/scenes/SceneLinkCard';

type Turns = { people: readonly AppPerson[]; pages: ReturnType<typeof usePicturePage>['pages']; plain: Palette };

const turnTo = (person: AppPerson) => { setCompact(false); router.setParams({ slug: person.slug }); };

const OnePerson = memo(function OnePerson({ person, people, pages, plain }: Turns & { person: AppPerson }) {
  const onScroll = usePageScroll(pages, person.slug);
  const bottom = useTabBarSpace();
  const art = personArt(person);
  const palette = onPicture(plain, art);
  const at = people.indexOf(person);
  const step = (other: AppPerson | undefined, name: string) => other && { name, label: sentenceName(other), onPress: () => turnTo(other) };
  return (
    <ForcePalette value={palette}>
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} style={{ backgroundColor: palette.paper }} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        <PageHead art={art} title={pageTitle(person)} seal={personSeal(person).seal.written} palette={palette} />
        <PersonPage headed person={person} palette={palette} onPerson={openPerson} />
        {scenesOf({ person: person.slug }).map((id, i) => <SceneLinkCard key={id} id={id} palette={palette} headed={i === 0} />)}
        <PrevNext before={step(people[at - 1], 'الترجمة السابقة')} after={step(people[at + 1], 'الترجمة التالية')} />
      </ScrollView>
    </ForcePalette>
  );
});

export default function PersonScreen() {
  const { slug = '', title, find, people: listed } = useLocalSearchParams<{ slug?: string } & Among>();
  const person = findPerson(slug);
  useStepDone('person', !!person);
  const plain = usePalette();
  const { palette, pages, atHead } = usePicturePage(person ? personArt(person) : 'person', slug);
  const among = useMemo(() => peopleAmong({ title, find, people: listed }), [title, find, listed]);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  if (!person) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  const people = among.includes(person) ? among : personOrder();
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <Pager data={people} index={people.indexOf(person)} keyOf={each => each.slug} onIndex={at => turnTo(people[at])}
        renderPage={each => <OnePerson person={each} people={people} pages={pages} plain={plain} />} />
    </PicturePage>
  );
}
