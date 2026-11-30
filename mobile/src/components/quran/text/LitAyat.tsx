import { num } from '@shared/quran/arabicNumber';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './AyahFlow';
import type { AyahMenuKeys } from '@/ui/AyahMenuPress';

export default function LitAyat({ ayat, menu, palette }: { ayat: { key?: string; words: string[]; lit: [number, number][]; number?: number }[];
  menu: AyahMenuKeys; palette: Palette }) {
  return (
    <AyahFlow color={palette.ink} menu={menu}>
      {ayat.map((ayah, k) => ayah.words.map((word, i) => (
        <AyahWords key={`${k}/${i}`} place={ayah.key && menu !== false ? { key: ayah.key, word: i } : undefined} look={ayah.lit.some(([from, to]) => i >= from && i <= to) ? { backgroundColor: palette.bands.mark } : undefined}>{`${k || i ? ' ' : ''}${word}`}</AyahWords>
      )).concat(ayah.number !== undefined ? [<AyahWords key={`${k}#`}>{` ${num(ayah.number)}`}</AyahWords>] : []))}
    </AyahFlow>
  );
}
