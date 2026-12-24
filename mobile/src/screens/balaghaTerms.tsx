import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Card from '@/ui/Card';
import { usePageWidth } from '@/ui/column';
import SectionHead from '@/components/SectionHead';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { PAGE_GUTTER, usePalette } from '@/lib/theme';
import { back, goTo } from '@/lib/ways';
import { counted } from '@shared/quran/arabicNumber';
import { plainName } from '@shared/quran/balaghaTerms';
import { balaghaChapters, balaghaExamples, balaghaTermsFound, itqanChapter } from '@shared/quran/balaghaBooks';

const KIND_PICTURES: Record<number, number> = {
  52: require('../../assets/balagha/lantern.webp'),
  53: require('../../assets/balagha/ships.webp'),
  54: require('../../assets/balagha/veil.webp'),
  55: require('../../assets/balagha/door.webp'),
  56: require('../../assets/balagha/roads.webp'),
  57: require('../../assets/balagha/scrolls.webp'),
  58: require('../../assets/balagha/tiles.webp'),
};
const TILE_GAP = 12;

function chapterWords(chapter: string) {
  const at = chapter.indexOf(': ');
  return at < 0 ? { title: chapter } : { over: chapter.slice(0, at), title: chapter.slice(at + 2) };
}

export default function BalaghaTermsScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const tile = Math.floor((usePageWidth() - 2 * PAGE_GUTTER - TILE_GAP) / 2);
  const [query, setQuery] = useState('');
  const chapters = useMemo(() => {
    const found = new Set(balaghaTermsFound(query));
    return balaghaChapters().map(([kind, list]) => [kind, list.filter(term => found.has(term))] as const).filter(([, list]) => list.length);
  }, [query]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في مصطلحات البلاغة', label: 'ابحث عن مصطلح' }} />
      <ScrollView ref={scroll} onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 40 }}>
        {!chapters.length && <Empty text="لا مصطلح بهذا الاسم. جرّب كلمة أقصر." palette={palette} />}
        {chapters.map(([kind, list]) => (
          <View key={kind} style={{ gap: 14 }}>
            <SectionHead picture={KIND_PICTURES[kind]} {...chapterWords(itqanChapter(kind))} size={36} palette={palette} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: TILE_GAP }}>
              {list.map(term => (
                <Card key={term.name} palette={palette} pad={[18, 16]} gap={6} accessibilityRole="link" accessibilityLabel={plainName(term.name)}
                  onPress={() => goTo({ pathname: '/term', params: { name: term.name } })} style={{ width: list.length === 1 ? '100%' : tile }}>
                  <Text style={{ color: palette.ink, fontSize: 25, lineHeight: 38, textAlign: 'right' }}>{plainName(term.name)}</Text>
                  <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{counted(balaghaExamples(term).length, ['مثال', 'مثالان', 'أمثلة', 'مثالًا'])}</Text>
                </Card>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
