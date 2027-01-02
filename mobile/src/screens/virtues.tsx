import { ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, ofName } from '@/lib/tarajim';
import VirtueCards from '@/components/tarajim/VirtueCards';
import { personLine } from '@/lib/sectionLines';

export default function VirtuesScreen() {
  const { palette, onScroll, atHead } = usePicturePage('person');
  const bottom = useTabBarSpace();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const person = findPerson(slug);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 28 }}>
        {person && <PageHead art="person" title={`مناقب ${ofName(person)}`} line={personLine('virtues', person)} palette={palette} />}
        {person && <VirtueCards person={person} palette={palette} />}
      </ScrollView>
    </PicturePage>
  );
}
