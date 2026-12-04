import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import SourceLine from '@/ui/SourceLine';
import TapRow from '@/ui/TapRow';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { back, goTo } from '@/lib/ways';
import { BayquniyyaLine, bayquniyyaSource } from '@/components/Bayquniyya';
import { BAYQUNIYYA, termsOfVerse, versesMatching } from '@shared/hadith/bayquniyya';

export default function BayquniyyaScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const [query, setQuery] = useState('');
  const verses = useMemo(() => versesMatching(query), [query]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في منظومة البيقوني', label: 'ابحث في أبيات المنظومة' }} />
      <ScrollView onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: topSpace + 8, paddingBottom: bottom }}>
        {!query && <>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 22, fontWeight: '700', textAlign: 'center' }}>{BAYQUNIYYA.title}</Text>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'center', marginTop: 4 }}>{BAYQUNIYYA.author}</Text>
          <SourceLine palette={palette} sources={bayquniyyaSource(BAYQUNIYYA.verses.map(verse => verse.n))} />
        </>}
        {!verses.length && <Empty text="لا بيت فيه هذه الكلمات" palette={palette} />}
        <View style={{ marginTop: 12 }}>
          {verses.map(verse => {
            const term = termsOfVerse(verse.n)[0];
            const line = <BayquniyyaLine verse={verse} palette={palette} />;
            return term
              ? <TapRow key={verse.n} role="link" hint={`يفتح ${term.name} في المصطلحات`} onPress={() => goTo({ pathname: '/hadith-terms', params: { term: term.name } })}
                style={{ flexDirection: 'column', borderBottomWidth: 1, borderColor: `${palette.rule}40` }}>{line}</TapRow>
              : <View key={verse.n} style={{ borderBottomWidth: 1, borderColor: `${palette.rule}40` }}>{line}</View>;
          })}
        </View>
      </ScrollView>
    </View>
  );
}
