import { plainName } from '@shared/quran/normalize';

export type Spot = { x: number; y: number };
export type TieWord = { from: Spot; to: Spot; w: number; h: number; fixed?: Spot };
type Name = Spot & { w: number; h: number };

const MIDDLE = 0.5;
const ALONG = [MIDDLE, ...Array.from({ length: 8 }, (_, i) => (i + 1) * 0.04).flatMap(off => [MIDDLE - off, MIDDLE + off])];
const APART = 6;
const WORD_LETTER = 0.6;
const NAME_LETTER = 0.4;

export const wordWidth = (words: string, size: number) => plainName(words).length * size * WORD_LETTER;
export const nameWidth = (name: string, size: number) => plainName(name).length * size * NAME_LETTER;
export const onLine = ({ from, to }: Pick<TieWord, 'from' | 'to'>, along: number): Spot => ({ x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along });

const shared = (at: Spot, a: { w: number; h: number }, b: Name, wide: number) =>
  Math.max(0, wide - Math.abs(at.x - b.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(at.y - b.y));

export function placeWords(words: readonly TieWord[], names: readonly Name[]): number[] {
  const along = words.map(() => MIDDLE);
  const at = (i: number, share = along[i]) => words[i].fixed ?? onLine(words[i], share);
  const cost = (i: number, share: number) => {
    const [word, spot] = [words[i], at(i, share)];
    return {
      share,
      words: words.reduce((sum, other, j) => (j === i ? sum : sum + shared(spot, word, { ...at(j), w: other.w, h: other.h }, Math.max(word.w, other.w) + APART)), 0),
      names: names.reduce((sum, name) => sum + shared(spot, word, name, (word.w + name.w) / 2), 0),
    };
  };
  for (let round = 0, moved = true; moved && round < words.length; round += 1) {
    moved = false;
    words.forEach((word, i) => {
      if (word.fixed) return;
      const now = cost(i, along[i]);
      if (!now.words && !now.names) return;
      const { share } = [along[i], ...ALONG].map(share => cost(i, share)).reduce((best, next) => (next.words < best.words || (next.words === best.words && next.names < best.names) ? next : best));
      moved ||= share !== along[i];
      along[i] = share;
    });
  }
  return along;
}
