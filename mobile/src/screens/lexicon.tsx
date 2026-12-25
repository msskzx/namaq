import { memo, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import Preserved from '@/ui/Preserved';
import TapRow from '@/ui/TapRow';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { type Palette } from '@/lib/theme';
import { back, goTo } from '@/lib/ways';
import { bookState, useBooks } from '@/lib/books';
import { isChapter, mukhtarHead, mukhtarSearch } from '@shared/lexicon/mukhtar';

// see docs/plans/muajam.md
const EntryRow = memo(function EntryRow({ at, palette }: { at: number; palette: Palette }) {
  const head = mukhtarHead(at);
  const chapter = isChapter(at);
  return (
    <TapRow role="link" onPress={() => goTo({ pathname: '/lexicon-entry', params: { at: String(at) } })}
      style={{ alignItems: 'center', gap: 10, paddingHorizontal: 6, paddingVertical: 8, marginTop: chapter ? 14 : 0, borderBottomWidth: 1, borderColor: `${palette.rule}60` }}>
      <View style={{ flex: 1 }}>
        <Preserved passage={head} quran={palette.quote} style={{ color: palette.ink, fontSize: chapter ? 20 : 18, lineHeight: 32, textAlign: 'right', writingDirection: 'rtl' }} />
      </View>
      <ChevronLeft size={18} color={palette.muted} />
    </TapRow>
  );
});

export default function LexiconScreen() {
  const { palette, onScroll: shrink, atHead } = usePicturePage('lexicon');
  const bottom = useTabBarSpace();
  const [query, setQuery] = useState('');
  useBooks();
  const on = bookState('mukhtar') === 'on';
  const found = useMemo(() => (on ? mukhtarSearch(query) : []), [on, query]);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في المعجم', label: 'ابحث عن كلمة أو جذر في مختار الصحاح' }} />
      <FlatList data={found} keyExtractor={String} onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        initialNumToRender={20} windowSize={9}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom }}
        ListHeaderComponent={<PageHead art="lexicon" title="المعجم" palette={palette} />}
        ListEmptyComponent={<Empty text={on ? 'لا مادة فيها هذه الكلمة. جرّب الجذر، مثل: ك ت ب.' : 'مختار الصحاح مخفي. أظهره من المكتبة.'} palette={palette} />}
        renderItem={({ item }) => <EntryRow at={item} palette={palette} />} extraData={palette} />
    </PicturePage>
  );
}
