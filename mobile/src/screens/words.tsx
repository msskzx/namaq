import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { searchWords, WORDS_COUNTING, WORDS_SOURCE } from '@shared/quran/words';
import { GHARIB_BOOK, GHARIB_EDITION, MUFRADAT_BOOK, MUFRADAT_EDITION } from '@shared/quran/gharib';
import { GHARIB_WORD_LIST, gharibWordPassage } from '@shared/quran/gharibWordsList';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import UnderBar, { useUnderBarSpace } from '@/ui/UnderBar';
import Preserved from '@/ui/Preserved';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { words } from '@/lib/words';
import { bookState, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { usePalette, type Palette } from '@/lib/theme';
import SourceLine from '@/ui/SourceLine';
import { sourceById } from '@shared/sources';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import { goTo } from '@/lib/ways';

export const WORDS_SHOWN = 40;

// see docs/plans/word-counts-app.md
const source = sourceById(WORDS_SOURCE);
const WEBSITE = 'https://namaq.vercel.app';

type Row = { kind: 'surah'; surah: number } | { kind: 'word'; lemma: number; at?: number };

const BOOK_ROWS: Row[] = GHARIB_WORD_LIST.flatMap((row, i): Row[] => {
  const word: Row = { kind: 'word', lemma: row.lemma, at: row.at };
  return GHARIB_WORD_LIST[i - 1]?.surah === row.surah ? [word] : [{ kind: 'surah', surah: row.surah }, word];
});

const openWord = (lemma: number) => goTo({ pathname: '/word', params: { ids: String(lemma) } });

export default function WordsScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const [topSpace, setUnder] = useUnderBarSpace();
  const [query, setQuery] = useState('');
  useBooks();
  const gharibOn = bookState('gharib') === 'on';
  const rows = useMemo<Row[]>(() => {
    if (query.trim()) return searchWords(words, query, WORDS_SHOWN).map(lemma => ({ kind: 'word', lemma }));
    if (gharibOn) return BOOK_ROWS;
    return words.lemmas.slice(0, WORDS_SHOWN).map((_, lemma) => ({ kind: 'word', lemma }));
  }, [query, gharibOn]);
  const books = [{ line: GHARIB_BOOK, quotes: [{ text: `${GHARIB_BOOK}، ${GHARIB_EDITION}.` }] }, { line: MUFRADAT_BOOK, quotes: [{ text: `${MUFRADAT_BOOK}، ${MUFRADAT_EDITION}.` }] }];
  const counts = source ? [{ line: source.title.ar, quotes: WORDS_COUNTING.map(text => ({ text })),
    links: [{ label: source.link.label, url: source.link.url }, { label: 'المصادر والتراخيص', url: `${WEBSITE}/attributions#${WORDS_SOURCE}` }] }] : [];
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في ألفاظ القرآن', label: 'ابحث عن كلمة في القرآن' }} />
      <UnderBar onHeight={setUnder} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <View style={{ paddingTop: 8 }}>
          <SourceLine palette={palette} sources={[...books.slice(0, 1), ...counts, ...books.slice(1)]} />
        </View>
      </UnderBar>
      <FlatList data={rows} keyExtractor={row => (row.kind === 'surah' ? `s${row.surah}` : `w${row.lemma}`)} initialNumToRender={14} windowSize={7}
        onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: topSpace, paddingBottom: bottom }}
        ListEmptyComponent={<Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center', marginTop: 24 }}>لا كلمة تطابق البحث.</Text>}
        renderItem={({ item }) => (item.kind === 'surah'
          ? <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', paddingTop: 14, paddingBottom: 4, paddingHorizontal: 6, borderBottomWidth: 1, borderColor: palette.rule }}>{`سورة ${surahNames[item.surah] ?? num(item.surah)}`}</Text>
          : <WordRow lemma={item.lemma} at={item.at} palette={palette} />)} />
    </View>
  );
}

function WordRow({ lemma, at, palette }: { lemma: number; at?: number; palette: Palette }) {
  const [name, count, root] = words.lemmas[lemma];
  return (
    <Pressable onPress={() => openWord(lemma)} accessibilityRole="button" accessibilityLabel={`${name}، ${num(count)} مرة`}
      style={({ pressed }) => ({ minHeight: 52, justifyContent: 'center', paddingHorizontal: 6, paddingVertical: at === undefined ? 0 : 8, borderBottomWidth: 1, borderColor: `${palette.rule}60`, backgroundColor: pressed ? palette.paperDeep : 'transparent' })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <QuranWord look={{ color: palette.ink }}>{name}</QuranWord>
        <Text style={{ flex: 1, color: palette.muted, fontSize: 14, textAlign: 'right' }}>{at === undefined ? root : ''}</Text>
        <Text style={{ color: palette.accent, fontSize: 16 }}>{num(count)}</Text>
      </View>
      {at !== undefined && <Preserved passage={gharibWordPassage(at)} lines={2} quran={palette.quote} style={{ color: palette.ink, fontSize: 16.5, lineHeight: 28, textAlign: 'right', writingDirection: 'rtl' }} />}
    </Pressable>
  );
}
