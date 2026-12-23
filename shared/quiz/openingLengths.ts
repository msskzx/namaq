import { normalizeWord } from '../quran/normalize';

const MIN_SHOWN = 3;
export const MIN_LEFT = 3;

export function openingLengths(all: readonly { words: readonly string[] }[]): number[] {
  const norm = all.map((ayah, at) => ({ at, words: ayah.words.map(normalizeWord) }));
  const compare = (a: string[], b: string[]) => {
    for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
    return a.length - b.length;
  };
  const shared = (a: string[] | undefined, b: string[]) => {
    let n = 0;
    while (a && n < a.length && n < b.length && a[n] === b[n]) n++;
    return n;
  };
  norm.sort((a, b) => compare(a.words, b.words));
  const opening = all.map(() => 0);
  norm.forEach(({ at, words }, i) => {
    const n = Math.max(MIN_SHOWN, shared(norm[i - 1]?.words, words) + 1, shared(norm[i + 1]?.words, words) + 1);
    if (n <= words.length - MIN_LEFT) opening[at] = n;
  });
  return opening;
}
