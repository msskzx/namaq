import { useMemo, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { ScanSearch, TableOfContents } from 'lucide-react-native';
import { useSharedValue } from 'react-native-reanimated';
import { num } from '@shared/quran/arabicNumber';
import { lemmasAtMushafWord } from '@shared/quran/words';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { bookState, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import { words as wordData } from '@/lib/words';
import type { Palette } from '@/lib/theme';
import Sheet, { RaiseOnTap, useSheetStop } from '@/ui/Sheet';
import StripTabs from '@/ui/StripTabs';
import { Text } from '@/ui/Text';
import { NoShare } from '@/ui/CardShare';
import type { InSight } from '@/ui/pageLift';
import Button from '@/ui/Button';
import { hasQiraat } from '@shared/quran/qiraatData';
import { sectionAt, surahTopicsOf } from '@shared/quran/surahTopics';
import { hasTrees } from '@/lib/branchList';
import { compareTargetsOfAyah } from '@/lib/compare';
import { TopicBody } from './TopicSheet';
import { PreviewBody } from './AyahPreviewSheet';
import { BalaghaBody } from './BalaghaSheet';
import { GharibBody } from './GharibSheet';
import { IrabBody, irabHeadWord } from './IrabSheet';
import WordChips from '@/ui/WordChips';
import { SheetWord } from './WordSheet';
import { FEATURE_ICON } from './featureIcons';
import Pager from '@/ui/Pager';
import { SheetHead, useSheetHead } from '@/ui/SheetHead';

export type AyahPart = 'tafsir' | 'balagha' | 'topics' | 'meaning' | 'irab' | 'trees' | 'places' | 'readings' | 'compare';
export type AyahSheetOpen = { key: string; part: AyahPart; word?: number };

type Jump = (surah: number, from: number, to: number) => void;
type Phrase = { label: string; onOpen: () => void };
export type SheetMenu = { lead: ReactNode; head: ReactNode; over: ReactNode; sight?: InSight; onSwipeUp?: () => void; phrase?: Phrase; onJump?: Jump; onDismiss: () => void };

const PARTS: { part: AyahPart; name: string; Icon: (typeof FEATURE_ICON)[keyof typeof FEATURE_ICON] | typeof ScanSearch }[] = [
  { part: 'tafsir', name: 'التفسير', Icon: FEATURE_ICON.tafsir },
  { part: 'balagha', name: 'البلاغة', Icon: FEATURE_ICON.balagha },
  { part: 'topics', name: 'الموضوعات', Icon: TableOfContents },
  { part: 'meaning', name: 'المعنى', Icon: FEATURE_ICON.words },
  { part: 'irab', name: 'الإعراب', Icon: FEATURE_ICON.irab },
  { part: 'trees', name: 'المتشابهات', Icon: FEATURE_ICON.trees },
  { part: 'places', name: 'المواضع', Icon: ScanSearch },
  { part: 'readings', name: 'القراءات', Icon: FEATURE_ICON.qiraat },
  { part: 'compare', name: 'المقارنة', Icon: FEATURE_ICON.compare },
];

const HAS: Partial<Record<AyahPart, (key: string) => boolean>> = {
  readings: hasQiraat,
  trees: hasTrees,
  compare: key => compareTargetsOfAyah(key).length > 0,
  topics: key => !!surahTopicsOf(Number(key.split(':')[0])),
};

const WORD_PARTS = new Set<AyahPart>(['irab', 'meaning', 'places']);

// see docs/plans/ayah-sheet.md
export default function AyahSheet({ open, onClose, actions, palette }: { open: AyahSheetOpen | null; onClose: () => void; actions?: SheetMenu; palette: Palette }) {
  const [kept, setKept] = useState(open);
  if (open && (open.key !== kept?.key || open.part !== kept.part || open.word !== kept.word)) setKept(open);
  const [headHigh, setHeadHigh] = useState(0);
  const [stripHigh, setStripHigh] = useState(0);
  return (
    <Sheet open={!!open} onClose={onClose} palette={palette} tall={!actions} half={actions && { first: headHigh && stripHigh ? headHigh + stripHigh : undefined, sight: actions.sight, over: actions.over, onSwipeUp: actions.onSwipeUp }} lead={actions?.lead} onDismiss={actions?.onDismiss} title={kept ? ayahName(kept.key) : undefined}>
      {actions && <View onLayout={event => setHeadHigh(event.nativeEvent.layout.height)}>{actions.head}</View>}
      <NoShare.Provider value>
        {kept && <AyahParts key={`${kept.key}/${kept.part}/${kept.word}`} start={kept} onStrip={setStripHigh} actions={actions} onClose={onClose} palette={palette} />}
      </NoShare.Provider>
    </Sheet>
  );
}

const HEAD_ROOM = 14;
const HEAD_GAP = 10;

const ayahName = (key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  return `${surahNames[surah] ?? num(surah)} ${num(ayah)}`;
};

function AyahParts({ start, onStrip, actions, onClose, palette }: { start: AyahSheetOpen; onStrip: (height: number) => void; actions?: SheetMenu; onClose: () => void; palette: Palette }) {
  const { key } = start;
  const { small, rise } = useSheetStop();
  const topics = !!actions?.onJump;
  const parts = useMemo(() => PARTS.filter(({ part }) => (part !== 'topics' || topics) && (HAS[part]?.(key) ?? true)), [key, topics]);
  const [part, setPart] = useState(start.part);
  const at = Math.max(0, parts.findIndex(each => each.part === part));
  const progress = useSharedValue(at);
  const words = useMemo(() => ayahMushafWords(key), [key]);
  const [word, setWord] = useState(Math.min(start.word ?? 0, Math.max(0, words.length - 1)));
  useBooks();
  const sadi = bookState('sadi') === 'on';
  const run = useMemo(() => (sadi ? tafsirSadiOf(key) : null), [sadi, key]);
  const runs = !!run && run.from !== run.to;
  const hasHead = (page: AyahPart) => (page === 'tafsir' && runs) || (WORD_PARTS.has(page) && words.length > 0);
  const headOf = (page: AyahPart) => (
    <View style={{ paddingTop: hasHead(page) ? HEAD_ROOM : HEAD_ROOM - HEAD_GAP, gap: HEAD_GAP }}>
      {page === 'tafsir' && runs ? (
        <Text style={{ color: palette.muted, fontSize: 16, paddingHorizontal: 2, textAlign: 'right' }}>{`الآيات ${num(run.from)}–${num(run.to)}`}</Text>
      ) : null}
      {page === 'places' && actions?.phrase && <Button label={actions.phrase.label} Icon={ScanSearch} onPress={actions.phrase.onOpen} />}
      {WORD_PARTS.has(page) && words.length > 0 && (
        <WordChips oneRow words={words} picked={word} onPick={setWord} dashed={page === 'irab' ? irabHeadWord(key, word) : undefined} palette={palette} />
      )}
    </View>
  );
  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <View onLayout={event => onStrip(event.nativeEvent.layout.height)}>
        <StripTabs labels={parts.map(each => each.name)} icons={parts.map(each => each.Icon)} at={at} onPick={i => { setPart(parts[i].part); if (small) rise(); }} progress={progress} palette={palette} />
      </View>
      <View style={{ flex: 1 }}><Pager data={parts} index={at} progress={progress} onIndex={i => setPart(parts[i].part)} keyOf={each => each.part} locked={part === 'trees'}
        renderPage={each => <SheetHead.Provider value={headOf(each.part)}><PartBody part={each.part} ayahKey={key} word={word} onWord={setWord} actions={actions} onClose={onClose} palette={palette} /></SheetHead.Provider>} />
        {!(part === 'places' && actions?.phrase) && <RaiseOnTap />}
      </View>
    </View>
  );
}

function PartBody({ part, ayahKey: key, word, onWord, actions, onClose, palette }: { actions?: SheetMenu; part: AyahPart; ayahKey: string; word: number; onWord: (word: number) => void; onClose: () => void; palette: Palette }) {
  switch (part) {
    case 'tafsir': case 'readings': case 'trees': case 'compare':
      return <PreviewBody key={part} preview={{ kind: part === 'readings' ? 'readings' : part, key }} fromWords={!!actions} onClose={onClose} palette={palette} />;
    case 'topics': {
      const [surah, ayah] = key.split(':').map(Number);
      return <TopicBody topic={{ surah, section: Math.max(0, sectionAt(surah, ayah)), ayah }} onJump={(at, from, to) => { onClose(); actions?.onJump?.(at, from, to); }} palette={palette} />;
    }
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
        : <NoPlaces palette={palette} />;
    }
  }
}

function NoPlaces({ palette }: { palette: Palette }) {
  return (
    <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 8 }}>
      {useSheetHead()}
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>لا مواضع لهذه الكلمة في معجم الكلمات.</Text>
    </ScrollView>
  );
}
