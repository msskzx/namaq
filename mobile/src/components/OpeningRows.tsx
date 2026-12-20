import { useState } from 'react';
import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { CONDITION_NOTES, CONDITION_SPANS, conditionLines, type OpeningCard, type OpeningWord } from '@shared/quran/openingKinds';
import { Text } from '@/ui/Text';
import Reference from '@/ui/Reference';
import { Tap } from '@/ui/Tap';
import Folded from '@/ui/Folded';
import { ayahOf, surahNames } from '@/lib/branches';
import { readAyah } from '@/lib/openReader';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';

const words = (key: string) => ayahOf(key)?.words ?? [];

type Light = { lit: string | null; onWord: (link: string) => void };

const placesOf = (surah: number, list: OpeningWord[]) => {
  let start = 0;
  return list.map((word, i) => {
    if ('end' in word) { start = i + 1; return undefined; }
    const end = list.slice(i).find(next => 'end' in next);
    return end && 'end' in end ? { key: `${surah}:${end.end}`, word: i - start } : undefined;
  });
};

function Ayah({ surah, words: list, menu, palette, light }: { surah: number; words: OpeningWord[]; menu: string | string[]; palette: Palette; light?: Light }) {
  const places = placesOf(surah, list);
  return (
    <AyahFlow color={palette.ink} menu={menu}>
      {list.map((word, i) => {
        const mark = 'text' in word ? word.mark : undefined;
        const lit = !!mark && mark.link === light?.lit;
        return <AyahWords key={i} place={places[i]} lit={lit} mark={mark && { kind: mark.kind, some: mark.some }} onPress={mark && light ? () => light.onWord(mark.link) : undefined}>
          {`${i > 0 ? ' ' : ''}${'end' in word ? num(word.end) : word.text}`}
        </AyahWords>;
      })}
    </AyahFlow>
  );
}

function Conditions({ surah, after, palette }: { surah: number; after: number; palette: Palette }) {
  const note = CONDITION_NOTES[surah];
  return (
    <View style={{ gap: 4, paddingTop: 4 }}>
      {conditionLines(surah).filter(line => Number(line.key.split(':')[1]) > after).map(line => (
        <View key={line.key} style={{ borderRightWidth: 2, borderColor: line.role === 'answer' ? palette.green : palette.rule, paddingRight: 8 }}>
          {line.role === 'answer' && <Text style={{ color: palette.muted, fontSize: 12, textAlign: 'right' }}>الجواب</Text>}
          <Ayah surah={Number(line.key.split(':')[0])} palette={palette} menu={line.key} words={[...words(line.key).map(text => ({ text })), { end: Number(line.key.split(':')[1]) }]} />
        </View>
      ))}
      <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 21, textAlign: 'right', paddingTop: 4 }}>{note.text}</Text>
      <Reference sources={[{ line: note.source.title, quotes: [], links: [{ label: note.source.title, url: note.source.url }] }]} palette={palette} />
    </View>
  );
}

export function OpeningRows({ card, palette, still, conditions, under }: { card: OpeningCard; palette: Palette; still?: boolean;
  conditions?: boolean; under?: (surah: number) => React.ReactNode }) {
  const [lit, setLit] = useState<string | null>(null);
  const light = still ? undefined : { lit, onWord: (link: string) => setLit(now => (now === link ? null : link)) };
  return <>
    {card.rows.map((row, r) => {
      const ends = row.words.flatMap(word => ('end' in word ? [word.end] : []));
      return (
        <View key={row.surah} style={{ paddingVertical: 6, borderTopWidth: r ? 1 : 0, borderColor: `${palette.rule}55` }}>
          {card.parts?.find(part => part.surahs[0] === row.surah) && <Text style={{ color: palette.ink, fontSize: 14, fontWeight: '700', textAlign: 'right', paddingBottom: 2 }}>{card.parts.find(part => part.surahs[0] === row.surah)!.label}</Text>}
          <Tap disabled={still} onPress={() => readAyah(`${row.surah}:1`)} accessibilityRole="link" accessibilityLabel={`افتح ${surahNames[row.surah]} في المصحف`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ color: palette.muted, fontSize: 14 }}>{surahNames[row.surah]}</Text>
          </Tap>
          <Ayah surah={row.surah} words={row.words} menu={ends.map(end => `${row.surah}:${end}`)} palette={palette} light={light} />
          {under?.(row.surah)}
          {conditions && CONDITION_SPANS[row.surah] && <Folded credit="الشرط وجوابه" bare palette={palette}><Conditions surah={row.surah} after={Math.max(...ends)} palette={palette} /></Folded>}
        </View>
      );
    })}
  </>;
}
