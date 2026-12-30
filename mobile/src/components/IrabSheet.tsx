import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ListTree } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import ExternalLink from '@/ui/ExternalLink';
import OpenInBook from '@/ui/OpenInBook';
import { num } from '@shared/quran/arabicNumber';
import { IRAB_SOURCES, morphLines, ukbariCredit, ukbariOf, ukbariPage, ukbariPassage, type BookPassage, type UkbariData } from '@shared/quran/irab';
import Preserved from '@/ui/Preserved';
import { CopyWords } from '@/ui/copySlot';
import { irabWordsAt } from '@shared/quran/irabData';
import { corpusWords } from '@shared/quran/words';
import { bookState, readBook, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';
import { BookList } from './Books';
import Card from '@/ui/Card';
import WordChips from '@/ui/WordChips';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import { useSheetHead } from '@/ui/SheetHead';
import { useLoaded } from '@/lib/hooks/useLoaded';

export type IrabTarget = { key: string; word: number };

// see docs/plans/irab.md
export function IrabBody({ target, palette, onClose, inline = false, onPick, chips = true, head = true }: { target: IrabTarget; palette: Palette; onClose?: () => void; inline?: boolean;
  onPick?: (word: number) => void; chips?: boolean; head?: boolean }) {
  useBooks();
  const { key } = target;
  const [surah, ayah] = key.split(':').map(Number);
  const words = useMemo(() => ayahMushafWords(key), [key]);
  const lines = useMemo(() => irabWordsAt(key), [key]);
  const [own, setOwn] = useState(Math.min(target.word, Math.max(0, words.length - 1)));
  const picked = onPick ? Math.min(target.word, Math.max(0, words.length - 1)) : own;
  const setPicked = onPick ?? setOwn;
  const corpus = corpusWords(key, picked);
  const shortOn = bookState('irab-words') === 'on';
  const ukbariOn = bookState('ukbari') === 'on';
  const ukbari = useLoaded(ukbariOn ? 'ukbari' : null, () => readBook<UkbariData>('ukbari').then(data => data ?? false));
  const passages = ukbari ? ukbariOf(ukbari, key, corpus) : [];
  const headChip = irabHeadWord(key, picked);
  const sheetHead = useSheetHead();
  const none = !shortOn && !ukbariOn;
  const sources = shortOn && (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {IRAB_SOURCES.map(source => <ExternalLink key={source.url} url={source.url} color={palette.muted} size={13}>{source.name}</ExternalLink>)}
    </View>
  );
  const body = (
    <>
      {!none && chips && <WordChips words={words} picked={picked} onPick={setPicked} dashed={headChip} palette={palette} />}
      {shortOn && (
        <Card palette={palette} pad={[10, 14]} gap={4}>
          <CopyWords>{[words[picked], ...corpus.flatMap(i => (lines[i] ? [lines[i].role, morphLines(lines[i].morph)] : []))].filter(Boolean).join('\n')}</CopyWords>
          <QuranWord look={{ color: palette.ink }} place={{ textAlign: 'right' }}>{words[picked]}</QuranWord>
          {corpus.map(i => lines[i] && (
            <View key={i} style={{ gap: 2 }}>
              {lines[i].role && <Text style={{ color: palette.ink, fontSize: 21, lineHeight: 34, textAlign: 'right' }}>{lines[i].role}</Text>}
              <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right' }}>{morphLines(lines[i].morph)}</Text>
            </View>
          ))}
        </Card>
      )}
      {ukbariOn && ukbari && passages.map((passage, i) => <Passage key={i} passage={passage} onWord={passage.from >= 0} palette={palette} onClose={onClose} />)}
      {none && !inline && <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right' }}>لم تبقِ كتابًا للإعراب على هاتفك. اختر ما تريد، ويعمل بلا اتصال.</Text>}
      {ukbariOn && ukbari === false && (
        <Text style={{ color: palette.miss, fontSize: 15, textAlign: 'right' }}>تعذّرت قراءة كتاب العكبري على هاتفك. احذفه ونزّله مرة أخرى.</Text>
      )}
      {!inline && (none || !ukbariOn || ukbari === false) && <BookList kind="irab" palette={palette} />}
    </>
  );
  if (inline) return <View style={{ gap: 10 }}>{body}</View>;
  return (
    <View style={{ flexShrink: 1 }}>
      {head && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingBottom: 8 }}>
        <ListTree size={20} color={palette.muted} />
        <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16 }}>{`${surahNames[surah] ?? num(surah)} ${num(ayah)}`}</Text>
      </View>}
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 8 }}>{sheetHead}{body}{sources}</ScrollView>
    </View>
  );
}

export function irabHeadWord(key: string, picked: number) {
  const lines = irabWordsAt(key);
  const heads = new Set(corpusWords(key, picked).map(i => lines[i]?.head).filter((head): head is number => head !== null && head !== undefined));
  return ayahMushafWords(key).findIndex((_, i) => corpusWords(key, i).some(c => heads.has(c)));
}

function Passage({ passage, onWord, palette, onClose }: { passage: BookPassage; onWord: boolean; palette: Palette; onClose?: () => void }) {
  return (
    <Card palette={palette} pad={[10, 14]} gap={4}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <ExternalLink url={ukbariPage(passage)} color={palette.muted} size={13} style={{ textAlign: 'right' }}>
            {onWord ? ukbariCredit(passage) : `${ukbariCredit(passage)}، على الآية`}
          </ExternalLink>
        </View>
        <OpenInBook book="ukbari" ayah={`${passage.surah}:${passage.ayah}`} onClose={onClose} palette={palette} />
      </View>
      <Preserved passage={ukbariPassage(passage)} quran={palette.quote} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </Card>
  );
}
