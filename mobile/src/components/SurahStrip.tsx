import BarStrip from '@/ui/BarStrip';
import type { Palette } from '@/lib/theme';

const FOLDED = 44;

export default function SurahStrip({ word, counts, picked, onPick, onLift, onSliding, names, palette }: {
  word: string; counts: number[]; picked: number | null; onPick: (surah: number) => void; onLift?: (surah: number) => void; onSliding?: (sliding: boolean) => void; names: Record<number, string>; palette: Palette;
}) {
  return <BarStrip title={`أين وردت كلمة «${word}» في المصحف`} counts={counts} picked={picked} onPick={onPick} onLift={onLift} onSliding={onSliding} name={i => names[i + 1]} ends={[names[1], names[114]]} folded={FOLDED}
    note="كل خطّ سورة، طوله على قدر ورود الكلمة فيها. المسه تر اسمها وآياتها." label="عدد مرات ورودها في كل سورة" palette={palette} />;
}
