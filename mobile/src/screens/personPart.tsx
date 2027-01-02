import { ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openPerson } from '@/lib/ways';
import { findPerson } from '@/lib/tarajim';
import { partHead, PersonPartView } from '@/components/PersonView';

export default function PersonPartScreen() {
  const bottom = useTabBarSpace();
  const { slug = '', part = '' } = useLocalSearchParams<{ slug?: string; part?: string }>();
  const person = findPerson(slug);
  const head = person && partHead(part, person);
  const { palette, onScroll, atHead } = usePicturePage(head?.art ?? 'person');
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        {person && head && <PageHead art={head.art} title={head.title} line={head.line} palette={palette} />}
        {person && head && <PersonPartView person={person} part={part} palette={palette} onPerson={openPerson} />}
      </ScrollView>
    </PicturePage>
  );
}
