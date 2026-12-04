const HONORIFICS: Record<string, string> = { '﵁': 'رضي الله عنه', '﵄': 'رضي الله عنهما', '﵂': 'رضي الله عنها', '﵃': 'رضي الله عنهم', 'ﷺ': 'صلى الله عليه وسلم', '﵀': 'رحمه الله' };

export const bookBody = (page: string) => page.split(/\n_{5,}/)[0].replace(/<[^>]+>/g, '');
export const BOUNDARY = 'ءءءء';
export const mistuBody = (page: string) => bookBody(page.split(/\n_{5,}/)[0].replace(/\[[٠-٩]+\/ ?[٠-٩]+\]|<span data-type="title"/g, ` ${BOUNDARY} `));

export function letters(text: string): string[] {
  return Object.entries(HONORIFICS).reduce((all, [mark, words]) => all.replaceAll(mark, ` ${words} `), text)
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^ء-ي ]/g, ' ')
    .split(/\s+/).filter(Boolean)
    .map(word => word.replace(/شئ$/, 'شيء'));
}

export type Difference = { ours: string; theirs: string };

function start(ours: string[], theirs: string[], joined: string): number | undefined {
  const votes = new Map<number, number>();
  for (let at = 0; at + 5 <= ours.length; at++) {
    const gram = ` ${ours.slice(at, at + 5).join(' ')} `;
    const first = joined.indexOf(gram);
    if (first < 0 || joined.indexOf(gram, first + 1) >= 0) continue;
    const word = joined.slice(0, first + 1).split(' ').length - 2 - at;
    votes.set(word, (votes.get(word) ?? 0) + 1);
  }
  const best = [...votes].sort((a, b) => b[1] - a[1])[0];
  return best && best[1] >= 3 && best[0] >= 0 && best[0] < theirs.length ? best[0] : undefined;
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

export function compare(report: string, book: string[], joined: string): Difference[] | undefined {
  const ours = letters(report);
  const at = start(ours, book, joined);
  if (at === undefined) return undefined;
  const from = book.lastIndexOf(BOUNDARY, at) + 1;
  const next = book.indexOf(BOUNDARY, at + 1);
  return diff(ours, book.slice(from, next < 0 ? undefined : next));
}
