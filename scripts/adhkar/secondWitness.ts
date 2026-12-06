const HONORIFICS: Record<string, string> = { '﵁': 'رضي الله عنه', '﵄': 'رضي الله عنهما', '﵂': 'رضي الله عنها', '﵃': 'رضي الله عنهم', 'ﷺ': 'صلى الله عليه وسلم', '﵀': 'رحمه الله' };

export const bookBody = (page: string) => page.split(/\n_{5,}/)[0].replace(/<[^>]+>/g, '');
export const BOUNDARY = 'ءءءء';
export const mistuBody = (page: string) => bookBody(page.split(/\n_{5,}/)[0].replace(/\[[٠-٩]+\/ ?[٠-٩]+\]|<span data-type="title"/g, ` ${BOUNDARY} `));

export function letters(text: string): string[] {
  return Object.entries(HONORIFICS).reduce((all, [mark, words]) => all.replaceAll(mark, ` ${words} `), text)
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
    .replace(/[^ء-ي ]/g, ' ')
    .split(/\s+/).filter(Boolean)
    .map(word => word.replace(/شئ$/, 'شيء'));
}

export type Difference = { ours: string; theirs: string };

export function gramIndex(book: string[]): Map<string, number[]> {
  const index = new Map<string, number[]>();
  for (let word = 0; word + 5 <= book.length; word++) {
    const gram = book.slice(word, word + 5).join(' ');
    const places = index.get(gram);
    if (places) places.push(word);
    else index.set(gram, [word]);
  }
  return index;
}

function starts(ours: string[], grams: Map<string, number[]>): [number, number][] {
  const votes = new Map<number, { count: number; first: number }>();
  for (let at = 0; at + 5 <= ours.length; at++)
    for (const word of grams.get(ours.slice(at, at + 5).join(' ')) ?? []) {
      const vote = votes.get(word - at);
      votes.set(word - at, { count: (vote?.count ?? 0) + 1, first: Math.min(vote?.first ?? word, word) });
    }
  return [...votes].filter(([offset, vote]) => offset + vote.first - offset >= 0 && vote.count >= 3).map(([, vote]): [number, number] => [vote.first, vote.count]).sort((a, b) => b[1] - a[1]);
}

function diff(a: string[], b: string[]): Difference[] {
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const out: Difference[] = [];
  let i = 0, j = 0, ours: string[] = [], theirs: string[] = [];
  const flush = () => { if (ours.length || theirs.length) out.push({ ours: ours.join(' '), theirs: theirs.join(' ') }); ours = []; theirs = []; };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { flush(); i++; j++; }
    else if (j < b.length && (i === a.length || lcs[i][j + 1] >= lcs[i + 1][j])) theirs.push(b[j++]);
    else ours.push(a[i++]);
  }
  flush();
  return out;
}

export type Found = { differences: Difference[] } | { missing: true } | { twice: number[] };

export function compare(report: string, book: string[], grams: Map<string, number[]>, within?: readonly [number, number]): Found {
  const ours = letters(report);
  const places = starts(ours, grams).filter(([word]) => !within || (word >= within[0] && word < within[1]));
  if (!places.length) return { missing: true };
  const section = (word: number) => book.lastIndexOf(BOUNDARY, word);
  const rivals = places.filter(([word, count]) => count * 2 >= places[0][1] && section(word) !== section(places[0][0])).map(([word]) => word);
  if (!within && rivals.length) return { twice: [places[0][0], ...rivals] };
  const at = places[0][0];
  const from = book.lastIndexOf(BOUNDARY, at) + 1;
  const next = book.indexOf(BOUNDARY, at + 1);
  return { differences: diff(ours, book.slice(from, next < 0 ? undefined : next)) };
}
