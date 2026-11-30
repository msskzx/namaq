import { num } from '@shared/quran/arabicNumber';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './AyahFlow';
import { menuKeys, type AyahMenuKeys } from '@/ui/AyahMenuPress';

export default function LitAyat({ ayat, menu, palette }: { ayat: { words: string[]; lit: [number, number][]; number?: number }[];
  menu: AyahMenuKeys; palette: Palette }) {
  const keys = menuKeys(menu);
  const placeOf = (k: number, word: number) => (keys.length === ayat.length ? { key: keys[k], word } : undefined);
  return (
    <AyahFlow color={palette.ink} menu={menu}>
      {ayat.map((ayah, k) => ayah.words.map((word, i) => (
        <AyahWords key={`${k}/${i}`} place={placeOf(k, i)} look={ayah.lit.some(([from, to]) => i >= from && i <= to) ? { backgroundColor: palette.bands.mark } : undefined}>{`${k || i ? ' ' : ''}${word}`}</AyahWords>
      )).concat(ayah.number !== undefined ? [<AyahWords key={`${k}#`}>{` ${num(ayah.number)}`}</AyahWords>] : []))}
    </AyahFlow>
  );
}
