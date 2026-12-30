import { useRef, useState } from 'react';
import { useCopied } from '@/ui/copySlot';
import { View } from 'react-native';
import Chip from '@/ui/Chip';
import RowScroll from '@/ui/RowScroll';
import type { Palette } from '@/lib/theme';
import { bandTone } from '@/lib/marks';

const GAP = 6;
const REACH = 4;

type Words = { words: string[]; picked?: number; with?: number[]; only?: readonly number[]; onPick: (word: number) => void; dashed?: number; palette: Palette };

export default function WordChips({ oneRow = false, ...row }: Words & { oneRow?: boolean }) {
  useCopied(() => ({ kind: 'ayah', text: row.words.join(' ') }));
  if (oneRow) return <SlidingWords key={row.words.join(' ')} {...row} />;
  return (
    <View accessibilityRole="tablist" accessibilityLabel="كلمات الآية" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 8 }}>
      {row.words.map((_, i) => <WordChip key={i} at={i} {...row} />)}
    </View>
  );
}

function SlidingWords(row: Words) {
  const { words, picked } = row;
  const measured = useRef(new Map<number, number>());
  const [widths, setWidths] = useState<number[]>([]);
  const measure = (at: number, width: number) => {
    measured.current.set(at, width);
    if (measured.current.size === words.length) setWidths(words.map((_, i) => measured.current.get(i)!));
  };
  const keep = picked === undefined || !widths.length ? undefined
    : { from: widths.slice(0, picked).reduce((sum, width) => sum + width + GAP, 0), width: widths[picked] };
  return (
    <View style={{ marginVertical: -REACH }}>
      <RowScroll keep={keep} contentStyle={{ paddingVertical: REACH }}>
        <View accessibilityRole="tablist" accessibilityLabel="كلمات الآية" style={{ flexDirection: 'row-reverse', gap: GAP }}>
          {words.map((_, i) => <View key={i} onLayout={event => measure(i, event.nativeEvent.layout.width)}><WordChip at={i} {...row} /></View>)}
        </View>
      </RowScroll>
    </View>
  );
}

function WordChip({ at, words, picked, with: along = [], only, onPick, dashed, palette }: Words & { at: number }) {
  const muted = !!only && !only.includes(at);
  return (
    <Chip role="tab" lit quran dashed={at === dashed && at !== picked} label={words[at]} on={at === picked || along.includes(at)} muted={muted} band={bandTone(palette, 'word')}
      onPress={muted ? undefined : () => onPick(at)} palette={palette} />
  );
}
