import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FEATURE_ICON } from './featureIcons';
import { Text } from '@/ui/Text';
import { num } from '@shared/quran/arabicNumber';
import { GHARIB_BOOK, GHARIB_EDITION, MUFRADAT_BOOK, MUFRADAT_EDITION, ayahWordMeanings, gharibCredit, gharibPage, mufradatCredit, mufradatInBook, mufradatPage, mufradatPassage, type MufradatEntry } from '@shared/quran/gharib';
import { bookState, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';
import { BookList } from './Books';
import { CardWithRow } from '@/ui/Card';
import type { Source } from '@/ui/sourceSlot';
import { SharedCard } from '@/ui/CardShare';
import EdgeBar from '@/ui/EdgeBar';
import WordChips from '@/ui/WordChips';
import OpenPart from '@/ui/OpenPart';
import Preserved from '@/ui/Preserved';
import type { Passage } from '@shared/bookText';
import { useSheetHead } from '@/ui/SheetHead';
import { gharibOfAyah, mufradatOfAyah } from '@shared/quran/wordBooks';

export type GharibTarget = { key: string; word: number };

export const BOOK_NAMES = { gharib: 'غريب القرآن لابن قتيبة', mufradat: 'المفردات للراغب' } as const;

// see docs/plans/alfaz-al-quran.md
export function GharibBody({ target, palette, head = true }: { target: GharibTarget; palette: Palette; head?: boolean }) {
  const meanings = useWordMeanings(target.key, target.word);
  const [surah, ayah] = target.key.split(':').map(Number);
  const sheetHead = useSheetHead();
  return (
    <View style={{ flexShrink: 1 }}>
      {head && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingBottom: 8 }}>
        <FEATURE_ICON.words size={20} color={palette.muted} />
        <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16 }}>{`${surahNames[surah] ?? num(surah)} ${num(ayah)}`}</Text>
      </View>}
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 8 }}>
        {sheetHead}
        <CardWithRow uncapped="home" palette={palette} pad={[10, 14]} source={meanings.source.length ? meanings.source : undefined}>
          <WordMeanings meanings={meanings} flow={head} palette={palette} />
        </CardWithRow>
        {meanings.booksOff && <BookList kind="gharib" palette={palette} />}
      </ScrollView>
    </View>
  );
}

export function useWordMeanings(key: string, start?: number) {
  useBooks();
  const gharibOn = bookState('gharib') === 'on';
  const mufradatOn = bookState('mufradat') === 'on';
  const all = useMemo(() => ayahWordMeanings(gharibOn ? gharibOfAyah(key) : [], mufradatOn ? mufradatOfAyah(key) : []), [key, gharibOn, mufradatOn]);
  const [chosen, setChosen] = useState({ key, word: start });
  const word = (chosen.key === key ? chosen.word : start) ?? all.explained[0];
  const meaning = word === undefined ? { gharib: [], mufradat: null } : all.at(word);
  const source = [...meaning.gharib, ...all.whole].flatMap(gharibSource).concat(meaning.mufradat ? mufradatSource(meaning.mufradat) : []);
  const books = [gharibOn && BOOK_NAMES.gharib, mufradatOn && BOOK_NAMES.mufradat].filter(Boolean).join(' · ');
  return { key, explained: all.explained, whole: all.whole, word, pick: (at: number) => setChosen({ key, word: at }), meaning, source, books,
    target: { key, word: word ?? 0 }, booksOff: !gharibOn || !mufradatOn, bothOn: gharibOn && mufradatOn, any: all.explained.length > 0 || all.whole.length > 0 };
}

export type WordMeaningsState = ReturnType<typeof useWordMeanings>;

export function WordMeanings({ meanings, flow = true, palette, onOpen }: { meanings: WordMeaningsState; flow?: boolean; palette: Palette; onOpen?: () => void }) {
  const words = useMemo(() => ayahMushafWords(meanings.key), [meanings.key]);
  const explained = new Set(meanings.explained);
  const { gharib: entries, mufradat: article } = meanings.meaning;
  const named = meanings.word === undefined ? [] : spanOf(entries, meanings.word);
  return (
    <View style={{ gap: 10 }}>
      {flow && <WordChips words={words} picked={meanings.word} with={named} only={meanings.explained} onPick={meanings.pick} palette={palette} />}
      {meanings.whole.map(entry => <BookSays key={entry.at} name={BOOK_NAMES.gharib} whole passage={entry.passage} palette={palette} onOpen={onOpen} />)}
      {entries.map(entry => <BookSays key={entry.at} name={BOOK_NAMES.gharib} passage={entry.passage} palette={palette} onOpen={onOpen} />)}
      {article && <BookSays name={BOOK_NAMES.mufradat} root={article[0]} passage={mufradatPassage(article)} palette={palette} onOpen={onOpen} />}
      {!entries.length && !article && !meanings.whole.length && meanings.bothOn && (
        <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center', paddingVertical: 8 }}>{explained.size ? 'لا كلام في الكتابين على هذه الكلمة.' : 'لا كلام في الكتابين على كلمات هذه الآية.'}</Text>
      )}
    </View>
  );
}

const spanOf = (entries: { words: [number, number][] }[], word: number) => {
  const spans = entries.flatMap(entry => entry.words).filter(([from, to]) => word >= from && word <= to);
  const from = Math.min(word, ...spans.map(span => span[0]));
  const to = Math.max(word, ...spans.map(span => span[1]));
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
};

function BookSays({ name, root, whole, passage, palette, onOpen }: { name: (typeof BOOK_NAMES)[keyof typeof BOOK_NAMES]; root?: string; whole?: boolean; passage: Passage; palette: Palette; onOpen?: () => void }) {
  const said = (
    <>
      <Text style={{ color: palette.ink, fontSize: 15.5, textAlign: 'right' }}>{[name, root && `[${root}]`, whole && 'على الآية'].filter(Boolean).join(' · ')}</Text>
      <EdgeBar tone={palette.rule}>
        <Preserved passage={passage} quran={palette.quote} selectable={!onOpen} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
      </EdgeBar>
    </>
  );
  return onOpen ? <OpenPart onPress={onOpen} hint="يفتح الكلمة في القرآن" style={{ gap: 2 }}>{said}</OpenPart> : <View style={{ gap: 2 }}>{said}</View>;
}

export const gharibSource = (entry: { page: number; id: number }): Source[] => [{ line: GHARIB_BOOK, quotes: [{ text: '', cite: gharibCredit(entry), url: gharibPage(entry), read: { book: 'gharib' as const, printed: `1:${entry.page}` } },
  { text: `${GHARIB_BOOK}، ${GHARIB_EDITION}. النص من نسخة المكتبة الشاملة التي نشرها موقع تراث، كلام ابن قتيبة وحده بلا حواشي المحقق.` }],
  places: [`ص ${num(entry.page)}`], editions: [GHARIB_EDITION] }];

export const mufradatSource = (article: MufradatEntry): Source[] => [{ line: MUFRADAT_BOOK, quotes: [{ text: '', cite: mufradatCredit(article), url: mufradatPage(article), read: mufradatInBook(article) },
  { text: `${MUFRADAT_BOOK}، ${MUFRADAT_EDITION}. النص من نسخة المكتبة الشاملة التي نشرها موقع تراث، كلام الراغب وحده بلا حواشي المحقق. المادة كاملة تحت عنوانه، ووُصلت بالكلمة من جذرها في المدونة القرآنية.` }],
  places: [`ص ${num(article[1])}${article[2] !== article[1] ? `–${num(article[2])}` : ''}`], editions: [MUFRADAT_EDITION] }];

export function Mufradat({ article, head, palette }: { article: MufradatEntry & { at: number };
  head?: React.ReactNode; palette: Palette }) {
  return (
    <SharedCard uncapped="home" palette={palette} pad={[10, 14]} shareHead={head} shareLabel="شارك كلام الراغب" source={mufradatSource(article)}
      saves={{ kind: 'mufradat', item: String(article.at), text: `الراغب: ${article[0]}` }}>
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`[${article[0]}]`}</Text>
      <Preserved passage={mufradatPassage(article)} quran={palette.quote} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </SharedCard>
  );
}
