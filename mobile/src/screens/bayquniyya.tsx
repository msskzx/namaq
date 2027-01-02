import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import Button from '@/ui/Button';
import { Library } from 'lucide-react-native';
import SourceLine from '@/ui/SourceLine';
import TapRow from '@/ui/TapRow';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back, goTo } from '@/lib/ways';
import { BayquniyyaLine, bayquniyyaSource } from '@/components/Bayquniyya';
import { BAYQUNIYYA, termsOfVerse, versesMatching } from '@shared/hadith/bayquniyya';
import { SECTION_LINE } from '@/lib/sectionLines';

export default function BayquniyyaScreen() {
  const { palette, onScroll, atHead } = usePicturePage('mustalah');
  const bottom = useTabBarSpace();
  const [query, setQuery] = useState('');
  const verses = useMemo(() => versesMatching(query), [query]);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في منظومة البيقوني', label: 'ابحث في أبيات المنظومة' }} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 0, paddingBottom: bottom }}>
        <PageHead art="mustalah" title={BAYQUNIYYA.title} line={SECTION_LINE.bayquniyya} sub={BAYQUNIYYA.author} palette={palette} />
        {!query && <SourceLine palette={palette} sources={bayquniyyaSource(BAYQUNIYYA.verses.map(verse => verse.n))} />}
        {!query && <View style={{ marginTop: 12, alignItems: 'flex-start' }}><Button pill Icon={Library} label="المصطلحات" onPress={() => goTo('/hadith-terms')} /></View>}
        {!verses.length && <Empty text="لا بيت فيه هذه الكلمات" palette={palette} />}
        <View style={{ marginTop: 12 }}>
          {verses.map(verse => {
            const term = termsOfVerse(verse.n)[0];
            const line = <BayquniyyaLine verse={verse} tag={term?.name} palette={palette} />;
            return term
              ? <TapRow key={verse.n} role="link" hint={`يفتح ${term.name} في المصطلحات`} onPress={() => goTo({ pathname: '/hadith-terms', params: { term: term.name } })}
                style={{ flexDirection: 'column', borderBottomWidth: 1, borderColor: `${palette.rule}40` }}>{line}</TapRow>
              : <View key={verse.n} style={{ borderBottomWidth: 1, borderColor: `${palette.rule}40` }}>{line}</View>;
          })}
        </View>
      </ScrollView>
    </PicturePage>
  );
}
