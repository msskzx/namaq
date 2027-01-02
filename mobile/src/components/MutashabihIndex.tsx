import { useMemo, type ReactNode } from 'react';
import { FlatList, View } from 'react-native';
import { Text } from '@/ui/Text';
import Chip from '@/ui/Chip';
import TapRow from '@/ui/TapRow';
import corpus from '@shared/quran/quranText/corpus';
import { surahName } from '@shared/quran/surahNames';
import { num } from '@shared/quran/arabicNumber';
import type { BranchPiece } from '@shared/quran/branchInventory';
import { indexRows, placesCount, surahCounts, type IndexRow } from '@shared/quran/mutashabih/surahIndex';
import { TAGS } from '@shared/quran/mutashabih/types';
import type { Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import Pager from '@/ui/Pager';
import AyahFlow, { AyahWords } from './quran/text/AyahFlow';

const words = new Map(corpus.ayat.map(ayah => [ayah.key, ayah.words]));
const placeName = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return `${surahName(surah)} ${num(ayah)}`; };
const booksLine = (names: string[]) => (names.length > 2 ? `${num(names.length)} كتب` : names.join(' و'));

function Row({ row, palette, onOpen }: { row: IndexRow; palette: Palette; onOpen: () => void }) {
  const { place, piece, lit } = row;
  const ayah = words.get(place.key) ?? [];
  const shown = ayah.slice(place.start, place.end);
  const others = row.others.slice(0, 2).map(placeName).join('، ') + (row.others.length > 2 ? ` و${num(row.others.length - 2)} غيرها` : '');
  const tag = piece.group?.tags[0];
  return (
    <TapRow role="link" onPress={onOpen} label={`${placeName(place.key)}: ${shown.join(' ')}${others ? `، ونظيرها ${others}` : ''}`}
      style={{ gap: 12, paddingVertical: 10, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: `${palette.rule}66` }}>
      <Text style={{ width: 34, color: palette.muted, fontSize: 14, paddingTop: 8, textAlign: 'right' }}>{num(Number(place.key.split(':')[1]))}</Text>
      <View style={{ flex: 1, gap: 4 }}>
        <AyahFlow color={palette.ink} menu={place.key} lines={2}>
          {shown.map((word, at) => <AyahWords key={at} lit={lit.includes(place.start + at)}>{`${word} `}</AyahWords>)}
        </AyahFlow>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {others ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{`ونظيرها ${others}`}</Text> : null}
          {tag && <Chip small role="text" label={TAGS[tag].ar} on={false} palette={palette} />}
          {row.books.length > 0 && <Text style={{ color: palette.muted, fontSize: 14 }}>{booksLine(row.books)}</Text>}
        </View>
      </View>
    </TapRow>
  );
}

function SurahPage({ pieces, surah, palette, top, bottom, onOpen, point }: {
  pieces: BranchPiece[]; surah: number; point?: ReactNode; palette: Palette; top: number; bottom: number; onOpen: (piece: BranchPiece, surah: number) => void;
}) {
  const rows = useMemo(() => indexRows(pieces, surah), [pieces, surah]);
  const onScroll = useShrinkOnScroll();
  return (
    <FlatList data={rows} keyExtractor={row => `${row.piece.id}:${row.place.key}:${row.place.start}`} initialNumToRender={8} windowSize={7} onScroll={onScroll} scrollEventThrottle={16}
      contentContainerStyle={{ paddingTop: top, paddingBottom: bottom }}
      ListHeaderComponent={<View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 6 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 20 }}>{surahName(surah)}</Text>
        <Text style={{ color: palette.muted, fontSize: 14 }}>{placesCount(rows.length)}</Text>
      </View>}
      renderItem={({ item, index }) => <View><Row row={item} palette={palette} onOpen={() => onOpen(item.piece, surah)} />{index === 0 && point}</View>} />
  );
}

export default function MutashabihIndex({ pieces, surah, onSurah, onOpen, point, palette, top, bottom }: {
  pieces: BranchPiece[]; surah: number; point?: ReactNode; onSurah: (surah: number) => void; onOpen: (piece: BranchPiece, surah: number) => void; palette: Palette; top: number; bottom: number;
}) {
  const counts = useMemo(() => surahCounts(pieces), [pieces]);
  const surahs = useMemo(() => counts.flatMap((count, at) => (count ? [at + 1] : [])), [counts]);
  const page = Math.max(0, surahs.indexOf(surah));
  return (
    <View style={{ flex: 1 }}>
      <Pager data={surahs} index={page} onIndex={at => onSurah(surahs[at])} keyOf={String}
        renderPage={each => <SurahPage pieces={pieces} surah={each} palette={palette} top={top} bottom={bottom} onOpen={onOpen} point={each === surahs[page] && point} />} />
    </View>
  );
}
