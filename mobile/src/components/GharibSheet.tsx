import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FEATURE_ICON } from './featureIcons';
import { Text } from '@/ui/Text';
import gharib from '@shared/data/quran/gharib';
import mufradat from '@shared/data/quran/mufradat';
import { num } from '@shared/quran/arabicNumber';
import { GHARIB_BOOK, GHARIB_EDITION, MUFRADAT_BOOK, MUFRADAT_EDITION, ayahWordMeanings, gharibAt, gharibCredit, gharibPage, mufradatAt, mufradatCredit, mufradatPage, type MufradatEntry } from '@shared/quran/gharib';
import { bookState, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';
import { BookList } from './Books';
import Sheet from '@/ui/Sheet';
import { CardWithRow } from '@/ui/Card';
import { NoShare, SharedCard } from '@/ui/CardShare';
import EdgeBar from '@/ui/EdgeBar';
import AyahFlow, { AyahWords } from './quran/text/AyahFlow';
import BookRuns from './quran/text/BookRuns';

export type GharibTarget = { key: string; word: number };

export const BOOK_NAMES = { gharib: 'غريب القرآن لابن قتيبة', mufradat: 'المفردات للراغب' } as const;

// see docs/plans/alfaz-al-quran.md
export default function GharibSheet({ target, onClose, palette }: { target: GharibTarget | null; onClose: () => void; palette: Palette }) {
  const [kept, setKept] = useState(target);
  if (target && target !== kept) setKept(target);
  return (
    <Sheet open={!!target} onClose={onClose} palette={palette}>
      <NoShare.Provider value>
      {kept && <GharibBody key={`${kept.key}/${kept.word}`} target={kept} palette={palette} />}
      </NoShare.Provider>
    </Sheet>
  );
}

export function GharibBody({ target, palette }: { target: GharibTarget; palette: Palette }) {
  const meanings = useWordMeanings(target.key, target.word);
  const [surah, ayah] = target.key.split(':').map(Number);
  return (
    <View style={{ flexShrink: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingBottom: 8 }}>
        <FEATURE_ICON.words size={20} color={palette.muted} />
        <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16 }}>{`${surahNames[surah] ?? num(surah)} ${num(ayah)}`}</Text>
      </View>
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 8 }}>
        <CardWithRow palette={palette} pad={[10, 14]} source={meanings.source.length ? meanings.source : undefined}>
          <WordMeanings meanings={meanings} palette={palette} />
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
  const all = useMemo(() => ayahWordMeanings(gharibOn ? gharibAt(gharib, key) : [], mufradatOn ? mufradatAt(mufradat, key) : []), [key, gharibOn, mufradatOn]);
  const [chosen, setChosen] = useState({ key, word: start });
  const word = (chosen.key === key ? chosen.word : start) ?? all.explained[0];
  const meaning = word === undefined ? { gharib: [], mufradat: null } : all.at(word);
  const source = [...meaning.gharib, ...all.whole].flatMap(gharibSource).concat(meaning.mufradat ? mufradatSource(meaning.mufradat) : []);
  const books = [gharibOn && BOOK_NAMES.gharib, mufradatOn && BOOK_NAMES.mufradat].filter(Boolean).join(' · ');
  return { key, explained: all.explained, whole: all.whole, word, pick: (at: number) => setChosen({ key, word: at }), meaning, source, books,
    target: { key, word: word ?? 0 }, booksOff: !gharibOn || !mufradatOn, bothOn: gharibOn && mufradatOn, any: all.explained.length > 0 || all.whole.length > 0 };
}

export type WordMeaningsState = ReturnType<typeof useWordMeanings>;

export function WordMeanings({ meanings, palette }: { meanings: WordMeaningsState; palette: Palette }) {
  const words = useMemo(() => ayahMushafWords(meanings.key), [meanings.key]);
  const explained = new Set(meanings.explained);
  const { gharib: entries, mufradat: article } = meanings.meaning;
  const chosen = (word: number) => word === meanings.word || entries.some(entry => entry.words.some(([from, to]) => word >= from && word <= to));
  const look = (word: number) => (chosen(word) ? { backgroundColor: palette.bands.word } : explained.has(word) ? { backgroundColor: palette.bands.mark } : undefined);
  const named = meanings.word === undefined ? [] : chosenWords(words, entries, meanings.word);
  return (
    <View style={{ gap: 10 }}>
      <AyahFlow color={palette.ink} menu={false}>
          {words.map((text, i) => (
          <AyahWords key={i} look={look(i)} onPress={explained.has(i) ? () => meanings.pick(i) : undefined}>{`${i ? ' ' : ''}${text}`}</AyahWords>
          ))}
      </AyahFlow>
      {named.length > 0 && (entries.length > 0 || article) ? (
        <AyahFlow color={palette.ink} menu={false}>{[...named.map(([at, text], i) => <AyahWords key={at}>{`${i ? ' ' : ''}${text}`}</AyahWords>), ':']}</AyahFlow>
      ) : null}
      {entries.map(entry => <BookSays key={entry.at} name={BOOK_NAMES.gharib} text={unnumbered(entry.text)} palette={palette} />)}
      {article && <BookSays name={`${BOOK_NAMES.mufradat} · [${article[0]}]`} text={article[4]} palette={palette} />}
      {meanings.whole.map(entry => <BookSays key={entry.at} name={`${BOOK_NAMES.gharib} · على الآية`} text={unnumbered(entry.text)} palette={palette} />)}
      {!entries.length && !article && !meanings.whole.length && meanings.bothOn && (
        <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center', paddingVertical: 8 }}>{explained.size ? 'لا كلام في الكتابين على هذه الكلمة.' : 'لا كلام في الكتابين على كلمات هذه الآية.'}</Text>
      )}
    </View>
  );
}

const chosenWords = (words: string[], entries: { words: [number, number][] }[], word: number) => {
  const spans = entries.flatMap(entry => entry.words).filter(([from, to]) => word >= from && word <= to);
  const from = Math.max(0, Math.min(word, ...spans.map(span => span[0])));
  const to = Math.max(word, ...spans.map(span => span[1]));
  return words.slice(from, to + 1).map((text, i) => [from + i, text] as const);
};

const unnumbered = (text: string) => text.replace(/^[٠-٩]+\s*-\s*/, '');

function BookSays({ name, text, palette }: { name: string; text: string; palette: Palette }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ color: palette.ink, fontSize: 15.5, textAlign: 'right' }}>{name}</Text>
      <EdgeBar tone={palette.rule}>
        <BookRuns text={text} quran={palette.accent} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
      </EdgeBar>
    </View>
  );
}

export const gharibSource = (entry: { page: number; id: number }) => [{ line: GHARIB_BOOK, quotes: [{ text: '', cite: gharibCredit(entry), url: gharibPage(entry) },
  { text: `${GHARIB_BOOK}، ${GHARIB_EDITION}. النص من نسخة المكتبة الشاملة التي نشرها موقع تراث، كلام ابن قتيبة وحده بلا حواشي المحقق.` }],
  places: [`ص ${num(entry.page)}`], editions: [GHARIB_EDITION] }];

export const mufradatSource = (article: MufradatEntry) => [{ line: MUFRADAT_BOOK, quotes: [{ text: '', cite: mufradatCredit(article), url: mufradatPage(article) },
  { text: `${MUFRADAT_BOOK}، ${MUFRADAT_EDITION}. النص من نسخة المكتبة الشاملة التي نشرها موقع تراث، كلام الراغب وحده بلا حواشي المحقق. المادة كاملة تحت عنوانه، ووُصلت بالكلمة من جذرها في المدونة القرآنية.` }],
  places: [`ص ${num(article[1])}${article[2] !== article[1] ? `–${num(article[2])}` : ''}`], editions: [MUFRADAT_EDITION] }];

export function Mufradat({ article, head, palette }: { article: MufradatEntry;
  head?: React.ReactNode; palette: Palette }) {
  return (
    <SharedCard palette={palette} pad={[10, 14]} shareHead={head} shareLabel="شارك كلام الراغب" source={mufradatSource(article)}>
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`[${article[0]}]`}</Text>
      <BookRuns text={article[4]} quran={palette.accent} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </SharedCard>
  );
}
