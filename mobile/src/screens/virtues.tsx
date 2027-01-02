import { useState } from 'react';
import { ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, ofName, PROPHET } from '@/lib/tarajim';
import ProphetVirtues from '@/components/tarajim/ProphetVirtues';
import VirtueCards from '@/components/tarajim/VirtueCards';
import { personLine } from '@/lib/sectionLines';

export default function VirtuesScreen() {
  const { palette, onScroll, atHead } = usePicturePage('person');
  const bottom = useTabBarSpace();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const person = findPerson(slug);
  const [query, setQuery] = useState('');
  const prophet = slug === PROPHET;
  const searching = prophet && query.trim() !== '';
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} search={prophet ? { value: query, onChangeText: setQuery, placeholder: 'ابحث في مناقبه ﷺ', label: 'ابحث في مناقبه ﷺ' } : undefined} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 28 }}>
        {person && <PageHead art="person" title={prophet ? 'مناقبه ﷺ' : `مناقب ${ofName(person)}`} line={personLine('virtues', person)} palette={palette} />}
        {person && !searching && <VirtueCards person={person} palette={palette} />}
        {prophet && <ProphetVirtues query={query} palette={palette} />}
      </ScrollView>
    </PicturePage>
  );
}
