import { memo, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import NumberGrid from '@/ui/NumberGrid';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import Preserved from '@/ui/Preserved';
import PrevNext from '@/ui/PrevNext';
import TapRow from '@/ui/TapRow';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { type Palette } from '@/lib/theme';
import { back, goTo, replaceInTab } from '@/lib/ways';
import { bookState, useBooks } from '@/lib/books';
import { isChapter, mukhtarEntry, mukhtarHead, mukhtarLetters, mukhtarRootMark, mukhtarSearch } from '@shared/lexicon/mukhtar';

const ROOT_LOOK = { root: { fontWeight: '700' } } as const;

// see docs/plans/muajam.md
const EntryRow = memo(function EntryRow({ at, palette }: { at: number; palette: Palette }) {
  const chapter = isChapter(at);
  return (
    <TapRow role="link" onPress={() => goTo({ pathname: '/lexicon-entry', params: { at: String(at) } })}
      style={{ alignItems: 'center', gap: 10, paddingHorizontal: 6, paddingVertical: 8, marginTop: chapter ? 14 : 0, borderBottomWidth: 1, borderColor: `${palette.rule}60` }}>
      <View style={{ flex: 1 }}>
        <Preserved passage={chapter ? mukhtarHead(at) : mukhtarEntry(at).passage} lines={chapter ? undefined : 2} marks={{ runs: mukhtarRootMark(at), looks: ROOT_LOOK }} quran={palette.quote} style={{ color: palette.ink, fontSize: chapter ? 20 : 18, lineHeight: 32, textAlign: 'right', writingDirection: 'rtl' }} />
      </View>
      <ChevronLeft size={18} color={palette.muted} />
    </TapRow>
  );
});

const letterWay = (letter: string) => ({ pathname: '/lexicon' as const, params: { letter } });

export default function LexiconScreen() {
  const { palette, onScroll: shrink, atHead } = usePicturePage('lexicon');
  const bottom = useTabBarSpace();
  const [query, setQuery] = useState('');
  useBooks();
  const on = bookState('mukhtar') === 'on';
  const { letter } = useLocalSearchParams<{ letter?: string }>();
  const typed = query.trim();
  const letters = on ? mukhtarLetters() : [];
  const place = letters.findIndex(each => each.letter === letter);
  const opened = letters[place];
  const listed = opened ? Array.from({ length: opened.to - opened.from }, (_, i) => opened.from + i) : [];
  const found = useMemo(() => (on && typed ? mukhtarSearch(typed) : []), [on, typed]);
  const step = (to: number, name: string) => (letters[to] ? { name, label: letters[to].letter, onPress: () => replaceInTab(letterWay(letters[to].letter)) } : undefined);
  const picking = on && !typed && !opened;
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في المعجم', label: 'ابحث عن كلمة أو جذر في مختار الصحاح' }} />
      <FlatList data={typed ? found : listed} keyExtractor={String} onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        initialNumToRender={20} windowSize={9}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom }}
        ListHeaderComponent={<PageHead art="lexicon" title="المعجم" palette={palette} />}
        ListFooterComponent={!typed && opened ? <PrevNext before={step(place - 1, 'الحرف السابق')} after={step(place + 1, 'الحرف التالي')} /> : undefined}
        ListEmptyComponent={picking
          ? <NumberGrid numbers={letters.map((_, i) => i)} name={i => letters[i].letter} label={i => `حرف ${letters[i].letter}`} wayOf={i => letterWay(letters[i].letter)} palette={palette} />
          : <Empty text={on ? 'لا مادة فيها هذه الكلمة. جرّب الجذر، مثل: ك ت ب.' : 'مختار الصحاح مخفي. أظهره من المكتبة.'} palette={palette} />}
        renderItem={({ item }) => <EntryRow at={item} palette={palette} />} extraData={palette} />
    </PicturePage>
  );
}
