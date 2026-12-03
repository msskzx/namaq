import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { ScanSearch } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { lemmasAtMushafWord } from '@shared/quran/words';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { bookState, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import { words as wordData } from '@/lib/words';
import type { Palette } from '@/lib/theme';
import Sheet from '@/ui/Sheet';
import StripTabs from '@/ui/StripTabs';
import { Text } from '@/ui/Text';
import { NoShare } from '@/ui/CardShare';
import { useAyahMenuFacts } from './AyahMenu';
import { PreviewBody } from './AyahPreviewSheet';
import { BalaghaBody } from './BalaghaSheet';
import { GharibBody } from './GharibSheet';
import { IrabBody, WordChips, irabHeadWord } from './IrabSheet';
import { SheetWord } from './WordSheet';
import { FEATURE_ICON } from './featureIcons';

export type AyahPart = 'tafsir' | 'irab' | 'meaning' | 'balagha' | 'readings' | 'trees' | 'compare' | 'places';
export type AyahSheetOpen = { key: string; part: AyahPart; word?: number };

const PARTS: { part: AyahPart; name: string; Icon: (typeof FEATURE_ICON)[keyof typeof FEATURE_ICON] | typeof ScanSearch }[] = [
  { part: 'tafsir', name: 'التفسير', Icon: FEATURE_ICON.tafsir },
  { part: 'irab', name: 'الإعراب', Icon: FEATURE_ICON.irab },
  { part: 'meaning', name: 'المعنى', Icon: FEATURE_ICON.words },
  { part: 'balagha', name: 'البلاغة', Icon: FEATURE_ICON.balagha },
  { part: 'readings', name: 'القراءات', Icon: FEATURE_ICON.qiraat },
  { part: 'trees', name: 'المتشابهات', Icon: FEATURE_ICON.trees },
  { part: 'compare', name: 'المقارنة', Icon: FEATURE_ICON.compare },
  { part: 'places', name: 'المواضع', Icon: ScanSearch },
];

const WORD_PARTS = new Set<AyahPart>(['irab', 'meaning', 'places']);

// see docs/plans/ayah-sheet.md
export default function AyahSheet({ open, onClose, palette }: { open: AyahSheetOpen | null; onClose: () => void; palette: Palette }) {
  const [kept, setKept] = useState(open);
  if (open && open !== kept) setKept(open);
  return (
    <Sheet open={!!open} onClose={onClose} palette={palette} tall>
      <NoShare.Provider value>
        {kept && <AyahParts key={`${kept.key}/${kept.part}/${kept.word}`} start={kept} onClose={onClose} palette={palette} />}
      </NoShare.Provider>
    </Sheet>
  );
}

function AyahParts({ start, onClose, palette }: { start: AyahSheetOpen; onClose: () => void; palette: Palette }) {
  const { key } = start;
  const facts = useAyahMenuFacts(key);
  const parts = useMemo(() => PARTS.filter(({ part }) => (part === 'readings' ? facts.readings : part === 'trees' ? facts.trees : part === 'compare' ? facts.compare : true)),
    [facts.readings, facts.trees, facts.compare]);
  const [part, setPart] = useState(start.part);
  const at = Math.max(0, parts.findIndex(each => each.part === part));
  const words = useMemo(() => ayahMushafWords(key), [key]);
  const [word, setWord] = useState(Math.min(start.word ?? 0, Math.max(0, words.length - 1)));
  const [surah, ayah] = key.split(':').map(Number);
  useBooks();
  const sadi = bookState('sadi') === 'on';
  const run = useMemo(() => (part === 'tafsir' && sadi ? tafsirSadiOf(key) : null), [part, sadi, key]);
  const step = (by: number) => { const next = parts[at + by]; if (next) setPart(next.part); };
  const swipe = Gesture.Pan()
    .enabled(part !== 'trees')
    .activeOffsetX([-30, 30])
    .failOffsetY([-12, 12])
    .onEnd(event => {
      if (Math.abs(event.translationX) > 60) scheduleOnRN(step, event.translationX > 0 ? 1 : -1);
    });
  return (
    <View style={{ flex: 1 }}>
      <StripTabs labels={parts.map(each => each.name)} icons={parts.map(each => each.Icon)} at={at} onPick={i => setPart(parts[i].part)} palette={palette} />
      <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 6, textAlign: 'right' }}>
        {`${surahNames[surah] ?? num(surah)} ${run && run.from !== run.to ? `${num(run.from)}–${num(run.to)}` : num(ayah)}`}
      </Text>
      {WORD_PARTS.has(part) && words.length > 0 && (
        <View style={{ paddingHorizontal: 16, paddingBottom: 10 }}>
          <WordChips words={words} picked={word} onPick={setWord} dashed={part === 'irab' ? irabHeadWord(key, word) : undefined} palette={palette} />
        </View>
      )}
      <GestureDetector gesture={swipe}>
        <View style={{ flex: 1 }}>
          <PartBody part={part} ayahKey={key} word={word} onWord={setWord} onClose={onClose} palette={palette} />
        </View>
      </GestureDetector>
    </View>
  );
}

function PartBody({ part, ayahKey: key, word, onWord, onClose, palette }: { part: AyahPart; ayahKey: string; word: number; onWord: (word: number) => void; onClose: () => void; palette: Palette }) {
  switch (part) {
    case 'tafsir': case 'readings': case 'trees': case 'compare':
      return <PreviewBody key={part} preview={{ kind: part === 'readings' ? 'readings' : part, key }} onClose={onClose} head={false} palette={palette} />;
    case 'irab':
      return <IrabBody target={{ key, word }} onPick={onWord} chips={false} head={false} onClose={onClose} palette={palette} />;
    case 'meaning':
      return <GharibBody key={word} target={{ key, word }} head={false} palette={palette} />;
    case 'balagha':
      return <BalaghaBody ayah={key} head={false} onClose={onClose} palette={palette} />;
    case 'places': {
      const lemmas = lemmasAtMushafWord(wordData, key, word);
      return lemmas.length
        ? <SheetWord key={word} lemmas={lemmas} onOpen={onClose} palette={palette} />
        : <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right', paddingHorizontal: 18 }}>لا مواضع لهذه الكلمة في معجم الكلمات.</Text>;
    }
  }
}
