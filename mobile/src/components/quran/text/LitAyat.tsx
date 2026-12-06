import { num } from '@shared/quran/arabicNumber';
import { partLit } from '@shared/quran/quranText/bands';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './AyahFlow';
import type { AyahMenuKeys } from '@/ui/AyahMenuPress';

type LitAyah = { key?: string; words: string[]; lit: [number, number][]; number?: number; forgot?: (word: number) => boolean; saved?: boolean };

export default function LitAyat({ ayat, menu, palette }: { ayat: LitAyah[];
  menu: AyahMenuKeys; palette: Palette }) {
  return (
    <AyahFlow color={palette.ink} menu={menu}>
      {ayat.map((ayah, k) => { const lit = partLit(ayah.lit, ayah.words.length); return ayah.words.map((word, i) => (
        <AyahWords key={`${k}/${i}`} place={ayah.key && menu !== false ? { key: ayah.key, word: i } : undefined} lit={lit.some(([from, to]) => i >= from && i <= to)} forgot={ayah.forgot?.(i)}>{`${k || i ? ' ' : ''}${word}`}</AyahWords>
      )).concat(ayah.number !== undefined ? [<AyahWords key={`${k}#`} saved={ayah.saved}>{` ${num(ayah.number)}`}</AyahWords>] : []); })}
    </AyahFlow>
  );
}
