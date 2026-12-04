import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import Preserved from '@/ui/Preserved';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette, type Palette } from '@/lib/theme';
import { back, goTo } from '@/lib/ways';
import { bookState, useBooks } from '@/lib/books';
import { isChapter, mukhtarHead, mukhtarSearch } from '@shared/lexicon/mukhtar';

// see docs/plans/muajam.md
const EntryRow = ({ at, palette }: { at: number; palette: Palette }) => {
  const head = mukhtarHead(at);
  const chapter = isChapter(at);
  return (
    <Pressable onPress={() => goTo({ pathname: '/lexicon-entry', params: { at: String(at) } })} accessibilityRole="link"
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 6, paddingVertical: 8, marginTop: chapter ? 14 : 0,
        borderBottomWidth: 1, borderColor: `${palette.rule}60`, backgroundColor: pressed ? palette.paperDeep : 'transparent' })}>
      <View style={{ flex: 1 }}>
        <Preserved passage={head} quran={palette.accent} style={{ color: chapter ? palette.accent : palette.ink, fontSize: chapter ? 20 : 18, lineHeight: 32, textAlign: 'right', writingDirection: 'rtl' }} />
      </View>
      <ChevronLeft size={18} color={palette.muted} />
    </Pressable>
  );
};

export default function LexiconScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const [query, setQuery] = useState('');
  useBooks();
  const on = bookState('mukhtar') === 'on';
  const found = useMemo(() => (on ? mukhtarSearch(query) : []), [on, query]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في المعجم', label: 'ابحث عن كلمة أو جذر في مختار الصحاح' }} />
      <FlatList data={found} keyExtractor={String} onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        initialNumToRender={20} windowSize={9}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: topSpace + 8, paddingBottom: bottom }}
        ListEmptyComponent={<Empty text={on ? 'لا مادة فيها هذه الكلمة. جرّب الجذر، مثل: ك ت ب.' : 'مختار الصحاح مخفي. أظهره من المكتبة.'} palette={palette} />}
        renderItem={({ item }) => <EntryRow at={item} palette={palette} />} />
    </View>
  );
}
