import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { ayahRuns } from '@shared/quran/ayahRuns';
import { placesLabel } from '@shared/quran/branches';
import type { Palette } from '@/lib/theme';
import { surahNames } from '@/lib/branches';
import { Text } from '@/ui/Text';
import AyahFlow, { AyahWords } from './AyahFlow';
import type { AyahMenuKeys } from '@/ui/AyahMenuPress';

type LitAyah = { key?: string; words: string[]; lit: [number, number][]; number?: number; forgot?: (word: number) => boolean; saved?: boolean };

const runMenu = (menu: AyahMenuKeys, run: LitAyah[]): AyahMenuKeys =>
  menu === false ? false : run.flatMap(ayah => (ayah.key ? [ayah.key] : []));

function Flow({ ayat, menu, palette }: { ayat: LitAyah[]; menu: AyahMenuKeys; palette: Palette }) {
  return (
    <AyahFlow color={palette.ink} menu={menu}>
      {ayat.map((ayah, k) => ayah.words.map((word, i) => (
        <AyahWords key={`${k}/${i}`} place={ayah.key && menu !== false ? { key: ayah.key, word: i } : undefined} lit={ayah.lit.some(([from, to]) => i >= from && i <= to)} forgot={ayah.forgot?.(i)}>{`${k || i ? ' ' : ''}${word}`}</AyahWords>
      )).concat(ayah.number !== undefined ? [<AyahWords key={`${k}#`} saved={ayah.saved}>{` ${num(ayah.number)}`}</AyahWords>] : []))}
    </AyahFlow>
  );
}

function RunHead({ keys, palette }: { keys: string[]; palette: Palette }) {
  const line = <View style={{ flex: 1, height: 1, backgroundColor: palette.rule }} />;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 6 }}>
      {line}
      <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14 }}>{placesLabel(keys, surahNames)}</Text>
      {line}
    </View>
  );
}

export default function LitAyat({ ayat, menu, named = false, palette }: { ayat: LitAyah[];
  menu: AyahMenuKeys; named?: boolean; palette: Palette }) {
  const runs = ayahRuns(ayat, ayah => ayah.key);
  if (runs.length === 1 && !named) return <Flow ayat={ayat} menu={menu} palette={palette} />;
  return (
    <View style={{ gap: 4 }}>
      {runs.map((run, r) => (
        <View key={run[0].key ?? r} style={{ gap: 4 }}>
          <RunHead keys={run.flatMap(ayah => (ayah.key ? [ayah.key] : []))} palette={palette} />
          <Flow ayat={run} menu={runMenu(menu, run)} palette={palette} />
        </View>
      ))}
    </View>
  );
}
