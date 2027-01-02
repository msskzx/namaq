import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { num, timesCount } from '@shared/quran/arabicNumber';
import { searchWords, WORDS_COUNTING, WORDS_SOURCE } from '@shared/quran/words';
import { GHARIB_BOOK, GHARIB_EDITION, MUFRADAT_BOOK, MUFRADAT_EDITION } from '@shared/quran/gharib';
import { gharibRows, gharibWordPassage } from '@shared/quran/gharibWordsList';
import { Text } from '@/ui/Text';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Preserved from '@/ui/Preserved';
import TapRow from '@/ui/TapRow';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { words } from '@/lib/words';
import { bookState, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { type Palette } from '@/lib/theme';
import SourceLine from '@/ui/SourceLine';
import { sourceById } from '@shared/sources';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import { GuideDot } from '@/components/HubGuide';
import { goTo } from '@/lib/ways';
import { SECTION_LINE } from '@/lib/sectionLines';

export const WORDS_SHOWN = 40;

// see docs/plans/word-counts-app.md
const source = sourceById(WORDS_SOURCE);

type Row = { kind: 'surah'; surah: number } | { kind: 'word'; lemma: number; at?: number };

const bookRows = () => gharibRows().flatMap((row, i, list): Row[] => {
  const word: Row = { kind: 'word', lemma: row.lemma, at: row.at };
  return list[i - 1]?.surah === row.surah ? [word] : [{ kind: 'surah', surah: row.surah }, word];
});

const openWord = (lemma: number) => goTo({ pathname: '/word', params: { ids: String(lemma) } });

export default function WordsScreen() {
  const { palette, onScroll: shrink, atHead } = usePicturePage('words');
  const bottom = useTabBarSpace();
  const [query, setQuery] = useState('');
  useBooks();
  const gharibOn = bookState('gharib') === 'on';
  const rows = useMemo<Row[]>(() => {
    if (query.trim()) return searchWords(words, query, WORDS_SHOWN).map(lemma => ({ kind: 'word', lemma }));
    if (gharibOn) return bookRows();
    return words.lemmas.slice(0, WORDS_SHOWN).map((_, lemma) => ({ kind: 'word', lemma }));
  }, [query, gharibOn]);
  const firstWord = rows.findIndex(row => row.kind === 'word');
  const books = [{ line: GHARIB_BOOK, quotes: [{ text: `${GHARIB_BOOK}، ${GHARIB_EDITION}.` }] }, { line: MUFRADAT_BOOK, quotes: [{ text: `${MUFRADAT_BOOK}، ${MUFRADAT_EDITION}.` }] }];
  const counts = source ? [{ line: source.title.ar, quotes: WORDS_COUNTING.map(text => ({ text })),
    links: [{ label: source.link.label, url: source.link.url }] }] : [];
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في غريب القرآن', label: 'ابحث عن كلمة في القرآن' }} />
      <FlatList data={rows} keyExtractor={row => (row.kind === 'surah' ? `s${row.surah}` : `w${row.lemma}`)} initialNumToRender={14} windowSize={7}
        onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom }}
        ListHeaderComponent={<>
          <PageHead art="words" title="غريب القرآن" line={SECTION_LINE.words} palette={palette} />
          <SourceLine palette={palette} sources={gharibOn ? [...books.slice(0, 1), ...counts, ...books.slice(1)] : [...counts, ...books]} />
        </>}
        ListEmptyComponent={<Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center', marginTop: 24 }}>لا كلمة تطابق البحث.</Text>}
        renderItem={({ item, index }) => (item.kind === 'surah'
          ? <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', paddingTop: 14, paddingBottom: 4, paddingHorizontal: 6, borderBottomWidth: 1, borderColor: palette.rule }}>{`سورة ${surahNames[item.surah] ?? num(item.surah)}`}</Text>
          : <View><WordRow lemma={item.lemma} at={item.at} palette={palette} />{index === firstWord && <GuideDot step="word" at="head" />}</View>)} />
    </PicturePage>
  );
}

function WordRow({ lemma, at, palette }: { lemma: number; at?: number; palette: Palette }) {
  const [name, count, root] = words.lemmas[lemma];
  const book = at !== undefined;
  return (
    <TapRow onPress={() => openWord(lemma)} label={book ? undefined : `${name}، ${timesCount(count)}`} hint="يفتح الكلمة"
      style={{ flexDirection: 'column', minHeight: 52, justifyContent: 'center', paddingHorizontal: 6, paddingVertical: book ? 8 : 0, borderBottomWidth: 1, borderColor: `${palette.rule}60` }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <QuranWord look={{ color: palette.ink }}>{name}</QuranWord>
        <Text style={{ flex: 1, color: palette.muted, fontSize: 14, textAlign: 'right' }}>{book ? '' : root}</Text>
        <Text style={{ color: palette.muted, fontSize: 14 }}>{timesCount(count)}</Text>
      </View>
      {book && <Preserved passage={gharibWordPassage(at)} lines={2} quran={palette.quote} style={{ color: palette.ink, fontSize: 16.5, lineHeight: 28, textAlign: 'right', writingDirection: 'rtl' }} />}
    </TapRow>
  );
}
