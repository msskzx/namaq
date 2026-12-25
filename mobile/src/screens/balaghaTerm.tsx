import { useMemo, useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Text } from '@/ui/Text';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { TermExampleCard, TermQuotes } from '@/components/BalaghaTerm';
import { ShareHead } from '@/ui/CardShare';
import { num } from '@shared/quran/arabicNumber';
import { plainName } from '@shared/quran/balaghaTerms';
import { balaghaExamples, balaghaTermNamed, itqanChapter } from '@shared/quran/balaghaBooks';

export default function BalaghaTermScreen() {
  const { palette, onScroll, atHead } = usePicturePage('balagha');
  const bottom = useTabBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { name = '' } = useLocalSearchParams<{ name?: string }>();
  const term = balaghaTermNamed(name);
  const examples = useMemo(() => (term ? balaghaExamples(term) : []), [term]);
  if (!term) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  const head = <ShareHead title={plainName(term.name)} sub={`${itqanChapter(term.kind)} · الإتقان للسيوطي`} palette={palette} />;
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 12 }}>
        <PageHead art="balagha" title={plainName(term.name)} sub={`${itqanChapter(term.kind)} · الإتقان للسيوطي`} palette={palette} />
        <TermQuotes term={term} head={head} palette={palette} />
        <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', marginTop: 4 }}>{`أمثلته في الإتقان (${num(examples.length)})`}</Text>
        {examples.map(example => <TermExampleCard key={example.entry} example={example} head={head} palette={palette} />)}
      </ScrollView>
    </PicturePage>
  );
}
