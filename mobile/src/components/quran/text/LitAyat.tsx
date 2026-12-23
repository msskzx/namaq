import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { ayahRuns } from '@shared/quran/ayahRuns';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './AyahFlow';
import AyahPlace from './AyahPlace';
import OpenPart from '@/ui/OpenPart';
import type { AyahMenuKeys } from '@/ui/AyahMenuPress';

type LitAyah = { key?: string; words: string[]; lit: [number, number][]; number?: number; forgot?: (word: number) => boolean; saved?: boolean };

const runMenu = (menu: AyahMenuKeys, run: LitAyah[]): AyahMenuKeys =>
  menu === false ? false : run.flatMap(ayah => (ayah.key ? [ayah.key] : []));

function Flow({ ayat, menu, lines, palette }: { ayat: LitAyah[]; menu: AyahMenuKeys; lines?: number; palette: Palette }) {
  return (
    <AyahFlow color={palette.ink} menu={menu} lines={lines} fades={!!lines}>
      {ayat.map((ayah, k) => ayah.words.map((word, i) => (
        <AyahWords key={`${k}/${i}`} place={ayah.key && menu !== false ? { key: ayah.key, word: i } : undefined} lit={ayah.lit.some(([from, to]) => i >= from && i <= to)} forgot={ayah.forgot?.(i)}>{`${k || i ? ' ' : ''}${word}`}</AyahWords>
      )).concat(ayah.number !== undefined ? [<AyahWords key={`${k}#`} saved={ayah.saved}>{` ${num(ayah.number)}`}</AyahWords>] : []))}
    </AyahFlow>
  );
}

export default function LitAyat({ ayat, menu, named = false, read = 'none', readLabel, note, edge = 0, lines, onOpen, palette }: { ayat: LitAyah[];
  menu: AyahMenuKeys; named?: boolean; read?: 'tap' | 'none'; readLabel?: (keys: string[]) => string; note?: string; edge?: number; lines?: number; onOpen?: { onPress: () => void; hint: string }; palette: Palette }) {
  const runs = ayahRuns(ayat, ayah => ayah.key);
  const flow = (run: LitAyah[], keys: AyahMenuKeys) => {
    const text = <Flow ayat={run} menu={keys} lines={lines} palette={palette} />;
    return onOpen ? <OpenPart {...onOpen}>{text}</OpenPart> : text;
  };
  if (runs.length === 1 && !named) return flow(ayat, menu);
  return (
    <View style={{ gap: 8 }}>
      {runs.map((run, r) => {
        const keys = run.flatMap(ayah => (ayah.key ? [ayah.key] : []));
        return (
          <View key={run[0].key ?? r} style={{ gap: 6 }}>
            <AyahPlace keys={keys} read={read} label={readLabel?.(keys)} note={r === 0 ? note : undefined} edge={edge} palette={palette} />
            {flow(run, runMenu(menu, run))}
          </View>
        );
      })}
    </View>
  );
}
