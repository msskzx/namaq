// see docs/plans/quran-shared-openings.md
import { wordKeys } from './quranData';
import type { BranchAyah } from './branches';
import { likeness, writing, type Likeness } from './wordMatch';
import { wordTokens } from './compare';
import { normalizeWord } from './normalize';
import { isContent, phraseLinks } from './phraseLinks';

type Match = { exact: number[]; written: number[]; rooted: number[]; links: Record<number, WordLink> };
export type AyahContext = { ayah: BranchAyah; before: BranchAyah | null; after: BranchAyah | null; match?: { exact: number[]; written?: number[]; rooted: number[]; links?: Record<number, WordLink> } };

export function isAyahKey(key: string) {
  const [surah, ayah] = key.split(':').map(Number);
  return /^[1-9]\d*:[1-9]\d*$/.test(key) && Number.isSafeInteger(surah) && surah <= 114 && Number.isSafeInteger(ayah);
}

export function ayahContexts(all: BranchAyah[], wanted: string[]): AyahContext[] {
  const byKey = new Map(all.map(ayah => [ayah.key, ayah]));
  return [...new Set(wanted)].flatMap(key => {
    const ayah = byKey.get(key);
    if (!ayah) return [];
    const [surah, number] = key.split(':').map(Number);
    return [{ ayah, before: byKey.get(`${surah}:${number - 1}`) ?? null, after: byKey.get(`${surah}:${number + 1}`) ?? null }];
  }).sort((a, b) => {
    const [as, aa] = a.ayah.key.split(':').map(Number);
    const [bs, ba] = b.ayah.key.split(':').map(Number);
    return as - bs || aa - ba;
  });
}

const tokens = (ayah: BranchAyah) => {
  const [surah, number] = ayah.key.split(':').map(Number);
  const norm = ayah.words.map(normalizeWord);
  const fallback = wordTokens(norm, wordKeys()[surah - 1]?.[number - 1]);
  return norm.map((_, i) => ayah.roots?.[i] ? `r:${ayah.roots[i]}` : ayah.lemmas?.[i] ? `p:${ayah.lemmas[i]!.replace(/\d+$/, '')}` : fallback[i]);
};

type Row = { words: string[]; keys: string[]; content: boolean[] };
const rowOf = (passage: BranchAyah[]): Row => ({
  words: passage.flatMap(ayah => ayah.words),
  keys: passage.flatMap(tokens),
  content: passage.flatMap(ayah => ayah.words.map((_, i) => isContent(ayah, i))),
});

function lcsPairs(a: number[], b: number[], ai: number, aj: number, bi: number, bj: number, pairs: Map<number, number>) {
  const n = aj - ai, m = bj - bi;
  const table = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    table[i][j] = a[ai + i] === b[bi + j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (a[ai + i] === b[bi + j]) { pairs.set(ai + i, bi + j); i++; j++; } else if (table[i + 1][j] >= table[i][j + 1]) i++; else j++;
  }
}

function alignedPairs(a: number[], b: number[]) {
  const pairs = new Map<number, number>();
  const split = (ai: number, aj: number, bi: number, bj: number) => {
    if (ai >= aj || bi >= bj) return;
    let best = 0, at = 0, bt = 0;
    const run = new Array<number>(bj - bi + 1).fill(0);
    for (let i = aj - 1; i >= ai; i--) for (let j = bi; j < bj; j++) {
      run[j - bi] = a[i] === b[j] ? (run[j - bi + 1] ?? 0) + 1 : 0;
      if (run[j - bi] > best) { best = run[j - bi]; at = i; bt = j; }
    }
    if (best < 2) { lcsPairs(a, b, ai, aj, bi, bj, pairs); return; }
    for (let k = 0; k < best; k++) pairs.set(at + k, bt + k);
    split(ai, at, bi, bt);
    split(at + best, aj, bt + best, bj);
  };
  split(0, a.length, 0, b.length);
  return pairs;
}

function once<T>(size: number, make: (i: number) => T): (i: number) => T {
  const made = new Array<T | undefined>(size);
  return i => (made[i] ??= make(i));
}

type Shared = { indices: (number | undefined)[]; rows: number; kind: Likeness };

function particleMatches(lists: number[][], all: { forms: string[]; lined: (m: number) => Map<number, number> }[], phrases: (n: number, m: number) => Map<number, number>): Shared[] {
  const used = lists.map(() => new Set<number>());
  const matches: Shared[] = [];
  lists.forEach((list, pivot) => list.forEach(i => {
    if (used[pivot].has(i)) return;
    const indices = lists.map((other, m) => {
      if (m === pivot) return i;
      if (other.every(j => used[m].has(j))) return undefined;
      const j = all[pivot].lined(m).get(i);
      return j !== undefined && other.includes(j) && !used[m].has(j) && phrases(pivot, m).has(i) ? j : undefined;
    });
    const forms = indices.flatMap((at, n) => at === undefined ? [] : [all[n].forms[at]]);
    if (forms.length < 2) return;
    indices.forEach((at, n) => at !== undefined && used[n].add(at));
    matches.push({ indices, rows: forms.length, kind: likeness(forms) });
  }));
  return matches;
}

export type WordLink = { link: string; rows: number; exact: boolean; kind: Likeness };

export function sharedByAll(contexts: AyahContext[]): AyahContext[] {
  if (contexts.length < 2) return contexts;
  const matches = sharedRows(contexts.map(context => rowOf([context.ayah])));
  return contexts.map((context, n) => ({ ...context, match: matches[n] }));
}

function holdersOf(lists: Iterable<string>[]): Map<string, number> {
  const holders = new Map<string, number>();
  for (const list of lists) for (const key of list) holders.set(key, (holders.get(key) ?? 0) + 1);
  return holders;
}

function sharedRows(rows: Row[]): Match[] {
  const raw = rows.map(row => row.keys);
  const sets = raw.map(keys => new Set(keys));
  const holders = holdersOf(sets);
  const inOthers = (key: string, n: number) => (holders.get(key) ?? 0) - (sets[n].has(key) ? 1 : 0) === rows.length - 1;
  const tokenised = raw.map((keys, n) => keys.map(key => {
    if (!/^[وف]./.test(key) || inOthers(key, n)) return key;
    const bare = key.slice(1);
    return inOthers(bare, n) ? bare : key;
  }));
  const numbers = new Map([...new Set(tokenised.flat())].map((key, i) => [key, i]));
  const numbered = tokenised.map(keys => keys.map(key => numbers.get(key)!));
  const all = rows.map((row, n) => ({
    forms: row.words,
    lined: once(rows.length, m => m === n ? new Map<number, number>() : alignedPairs(numbered[n], numbered[m])),
  }));
  const places = new Map<string, number[][]>();
  for (const [key, held] of holdersOf(tokenised.map(keys => new Set(keys)))) if (held > 1) places.set(key, rows.map(() => []));
  tokenised.forEach((keys, n) => keys.forEach((key, i) => places.get(key)?.[n].push(i)));
  const sharedKeys = [...places];
  const rooted = sharedKeys.filter(([key]) => key.startsWith('r:')).flatMap(([, lists]) => {
    const count = Math.min(...lists.map(list => list.length));
    const spelt = holdersOf(lists.map((list, n) => new Set(list.map(i => writing(all[n].forms[i])))));
    const ordered = lists.map((list, n) => {
      if (list.length === count) return list;
      const alike = (i: number) => -spelt.get(writing(all[n].forms[i]))!;
      const rank = once(all[n].forms.length, i => -lists.filter((other, m) => other.length && all[n].lined(m).has(i)).length);
      const ranked = [...list].sort((x, y) => alike(x) - alike(y) || rank(x) - rank(y) || x - y);
      return [...ranked.slice(0, count).sort((x, y) => x - y), ...ranked.slice(count)];
    });
    return Array.from({ length: Math.max(...lists.map(list => list.length)) }, (_, at) => {
      const indices = ordered.map(list => list[at]);
      const forms = indices.flatMap((i, n) => i === undefined ? [] : [all[n].forms[i]]);
      return { indices, rows: forms.length, kind: likeness(forms) };
    }).filter(match => match.rows > 1);
  });
  const rootedIn = rows.map((_, n) => rooted.filter(({ indices }) => indices[n] !== undefined));
  const phrasesOf = all.map(({ lined }, n) => once(rows.length, m => {
    const aligned = lined(m);
    const small = [...aligned].filter(([i]) => !tokenised[n][i].startsWith('r:'));
    const linked = rootedIn[n].flatMap(({ indices }) => m === n || indices[m] === undefined ? [] : [[indices[n]!, indices[m]] as const]);
    const inPhrases = (pairs: Map<number, number>) => phraseLinks(pairs, i => rows[n].content[i], [rows[n].words.length, rows[m].words.length]);
    return new Map([...inPhrases(aligned), ...inPhrases(new Map([...small, ...linked]))]);
  }));
  const shared = [...rooted, ...sharedKeys.filter(([key]) => !key.startsWith('r:')).flatMap(([, lists]) => particleMatches(lists, all, (n, m) => phrasesOf[n](m)))];
  return rows.map((_, n) => {
    const lists: Record<Likeness, number[]> = { exact: [], written: [], root: [] };
    const links: Record<number, WordLink> = {};
    shared.forEach((match, link) => {
      const i = match.indices[n];
      if (i === undefined) return;
      links[i] = { link: String(link), rows: match.rows, exact: match.kind === 'exact', kind: match.kind };
      if (match.rows === rows.length) lists[match.kind].push(i);
    });
    const sorted = (list: number[]) => list.sort((x, y) => x - y);
    return { exact: sorted(lists.exact), written: sorted(lists.written), rooted: sorted(lists.root), links };
  });
}

type Passage = { ayah: BranchAyah; at: number }[];

function passagesOf(row: BranchAyah): Passage {
  const boundaries = [-1, ...row.words.flatMap((word, i) => word === '۝' || word.startsWith('﴿') ? [i] : []), row.words.length];
  return boundaries.slice(1).flatMap((end, i) => {
    const at = boundaries[i] + 1;
    return at === end ? [] : [{ at, ayah: { ...row, words: row.words.slice(at, end), roots: row.roots?.slice(at, end), lemmas: row.lemmas?.slice(at, end) } }];
  });
}

export function sharedByPassages(passages: BranchAyah[][]): Match[][] {
  const matches = sharedRows(passages.map(rowOf));
  return passages.map((passage, n) => {
    let from = 0;
    return passage.map(ayah => {
      const start = from;
      from += ayah.words.length;
      const own = (list: number[]) => list.filter(i => i >= start && i < from).map(i => i - start);
      const { exact, written, rooted, links } = matches[n];
      return { exact: own(exact), written: own(written), rooted: own(rooted), links: Object.fromEntries(own(Object.keys(links).map(Number)).map(i => [i, links[start + i]])) };
    });
  });
}

export function treeContexts(ayat: BranchAyah[], wholePassages = false): AyahContext[] {
  const contexts = ayat.map(ayah => ({ ayah, before: null, after: null, match: { exact: [] as number[], written: [] as number[], rooted: [] as number[] } }));
  const passages = ayat.map(passagesOf);
  const add = (row: number, at: number, match: AyahContext['match']) => {
    for (const kind of ['exact', 'written', 'rooted'] as const) contexts[row].match[kind].push(...(match?.[kind] ?? []).map(i => at + i));
  };
  if (wholePassages) {
    sharedByPassages(passages.map(passage => passage.map(item => item.ayah))).forEach((matches, row) => matches.forEach((match, i) => add(row, passages[row][i].at, match)));
    return contexts;
  }
  for (let step = 0; step < Math.max(0, ...passages.map(passage => passage.length)); step++) {
    const selected = passages.flatMap((passage, row) => passage[step] ? [{ ...passage[step], row }] : []);
    sharedByAll(selected.map(({ ayah }) => ({ ayah, before: null, after: null }))).forEach((context, i) => add(selected[i].row, selected[i].at, context.match));
  }
  return contexts;
}

export type Neighbour = Pick<BranchAyah, 'key' | 'page' | 'words' | 'roots' | 'lemmas'> & { basmala?: string[] };
export type Surrounding = { before: Record<string, Neighbour | null>; after: Record<string, Neighbour | null> };

const NO_BASMALA = 9;

export function surrounding(all: BranchAyah[], before: string[], after: string[]): Surrounding {
  const at = new Map(all.map((ayah, i) => [ayah.key, i]));
  const basmala = all.find(ayah => ayah.key === '1:1')?.words;
  const neighbour = (key: string, step: 1 | -1): Neighbour | null => {
    const i = at.get(key);
    if (i !== undefined && step === -1 && (key === '1:1' || key === '1:2')) {
      const last = at.get('114:6');
      if (last !== undefined) {
        const { key: previous, page, words } = all[last];
        return { key: previous, page, words, ...(all[last].roots && { roots: all[last].roots, lemmas: all[last].lemmas }), ...(key === '1:2' && basmala && { basmala }) };
      }
    }
    const found = i === undefined ? undefined : all[i + step];
    if (!found) return null;
    const { page, words } = found;
    const crossed = found.key.split(':')[0] !== key.split(':')[0];
    const opened = Number((step === 1 ? found.key : key).split(':')[0]);
    return { key: found.key, page, words, ...(found.roots && { roots: found.roots, lemmas: found.lemmas }), ...(crossed && basmala && opened !== NO_BASMALA && { basmala }) };
  };
  return {
    before: Object.fromEntries(before.map(key => [key, neighbour(key, -1)])),
    after: Object.fromEntries(after.map(key => [key, neighbour(key, 1)])),
  };
}

export function likenessOf(match: AyahContext['match'], i: number): Likeness | undefined {
  if (!match) return undefined;
  return match.rooted.includes(i) ? 'root' : match.written?.includes(i) ? 'written' : match.exact.includes(i) ? 'exact' : undefined;
}
