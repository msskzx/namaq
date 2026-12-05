import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { back, goTo } from '@/lib/ways';
import terms from '@shared/data/quran/balaghaTerms';
import itqan from '@shared/data/quran/itqanBalagha';
import { counted } from '@shared/quran/arabicNumber';
import { chapterTitle, plainName, searchTerms, examplesOf, termPassage, termsByChapter } from '@shared/quran/balaghaTerms';
import Preserved from '@/ui/Preserved';

export default function BalaghaTermsScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [query, setQuery] = useState('');
  const chapters = useMemo(() => {
    const found = new Set(searchTerms(terms, query));
    return termsByChapter(terms).map(([kind, list]) => [kind, list.filter(term => found.has(term))] as const).filter(([, list]) => list.length);
  }, [query]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في مصطلحات البلاغة', label: 'ابحث عن مصطلح' }} />
      <ScrollView ref={scroll} onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 10 }}>
        {!chapters.length && <Empty text="لا مصطلح بهذا الاسم. جرّب كلمة أقصر." palette={palette} />}
        {chapters.map(([kind, list]) => (
          <View key={kind} style={{ gap: 8 }}>
            <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', marginTop: 6 }}>{chapterTitle(itqan, kind)}</Text>
            {list.map(term => {
              const count = examplesOf(itqan, term).length;
              const name = plainName(term.name);
              return (
                <Card key={term.name} palette={palette} pad={[10, 14]} accessibilityRole="link" accessibilityLabel={name}
                  onPress={() => goTo({ pathname: '/term', params: { name: term.name } })}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.ink, fontSize: 19, textAlign: 'right' }}>{name}</Text>
                    <Preserved passage={termPassage(term.quotes[0])} quran={palette.quote} lines={1} style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }} />
                  </View>
                  <Text style={{ color: palette.muted, fontSize: 13 }}>{counted(count, ['مثال', 'مثالان', 'أمثلة'])}</Text>
                  <ChevronLeft size={18} color={palette.muted} />
                </Card>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
