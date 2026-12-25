import { ayahOf, ayahPairs, keyOrder, pairChains, pairsBySurah, pairsFor, surahPairs, surahOf, type AyahPair } from '@/lib/quran/mutashabih/pairs';
import { pairColumns, withAliases, type CompactColumn, type SimilarAyahPair } from '@/lib/quran/mutashabih/similar';
import type { PhraseOccurrence } from '@shared/quran/phraseTrees';
import type { BranchAyah } from '@shared/quran/branches';
import { isContent, phraseLinks } from '@shared/quran/phraseLinks';
import { TANASUB_LINKS, tanasubLinksFor, type TanasubLink } from '@shared/quran/tanasubLinks';
import { compareVerdicts, keptPair, verdictFor } from '@/lib/quran/curation/comparePairs';
import { encodeAyat, type CardSide, type MarkKind, type PairCard, type SurahPair } from '@shared/quran/cardCodec';
import links from '@/lib/quran/curation/compareLinks.json';
import type {Group} from '@shared/quran/mutashabih/types';
export function cardBuilder(treeData:{ayat:BranchAyah[]},groups:Group[],pairs:SimilarAyahPair[],hiddenTrees:Set<string>=new Set()){
  const words = new Map((treeData.ayat as { key: string; words: string[] }[]).map(ayah => [ayah.key, ayah.words]));
  const corpusAyat = new Map((treeData.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah]));
  /** `remove` lists engine links `[a word, b word]` that a reader judged wrong for this pair. */
  type CuratedLinks = { pair: string; links: SimilarAyahPair['columns']; remove?: [number, number][]; why: string; source: string };

  /** The engine's links without the small words («من»، «لا») that no phrase the two ayat share holds, by the rule trees use. */
  function inPhrases(a: string, b: string, columns: CompactColumn[]): CompactColumn[] {
    const [left, right] = [a, b].map(key => withAliases(corpusAyat.get(key)!));
    const kept = phraseLinks(new Map(columns.map(([i, j]) => [i, j])), i => isContent(left, i), [left.words.length, right.words.length]);
    return columns.filter(([i, j]) => kept.get(i) === j);
  }

  /** Word links added by hand or from a book: they win over the engine's on the same words, and add the pair if the engine has none. */
  function withCuratedLinks(pairs: SimilarAyahPair[]): SimilarAyahPair[] {
    const curated = new Map((links.links as CuratedLinks[]).map(item => [item.pair, item]));
    const merged = pairs.map(pair => {
      const item = curated.get(`${pair.a}|${pair.b}`);
      curated.delete(`${pair.a}|${pair.b}`);
      const columns = inPhrases(pair.a, pair.b, pair.columns);
      if (!item) return { ...pair, columns };
      const [takenA, takenB] = [new Set(item.links.map(column => column[0])), new Set(item.links.map(column => column[1]))];
      const removed = new Set(item.remove?.map(([i, j]) => `${i}:${j}`));
      return { ...pair, columns: [...item.links, ...columns.filter(([i, j]) => !takenA.has(i) && !takenB.has(j) && !removed.has(`${i}:${j}`))] };
    });
    return [...merged, ...[...curated.values()].map(item => {
      const [a, b] = item.pair.split('|');
      return { a, b, columns: item.links };
    })];
  }

  const joinSpans = new WeakMap<AyahPair[], [number, number][]>();

  /** A curated join ("43:10-12|78:6-16") puts every kept pair inside both ranges on one card, for passages that run in a different order. The card shows each range whole, including ayat with no partner. */
  function joinCurated(chains: AyahPair[][]) {
    return ((links as { joins?: string[] }).joins ?? []).reduce((current, join) => {
      const [a, b] = join.split('|').map(side => {
        const [surah, range] = side.split(':');
        const [from, to = from] = range.split('-').map(Number);
        return { surah: Number(surah), from, to };
      });
      const inside = (key: string, side: typeof a) => surahOf(key) === side.surah && ayahOf(key) >= side.from && ayahOf(key) <= side.to;
      const within = (chain: AyahPair[]) => chain.every(pair => inside(pair.a, a) && inside(pair.b, b));
      const joined = current.filter(within).flat().sort((p, q) => keyOrder(p.a) - keyOrder(q.a) || keyOrder(p.b) - keyOrder(q.b));
      if (joined.length) joinSpans.set(joined, [[a.from, a.to], [b.from, b.to]]);
      return joined.length ? [...current.filter(chain => !within(chain)), joined] : current;
    }, chains);
  }

  // The surah-order books' groups are compare's own book cards on branches; they name no family for the engine's pairs.
  const found = ayahPairs(withCuratedLinks(pairs), groups.filter(group => !group.tanasub));
  /** Curation runs after the engine: pairs a reader judged to share only vocabulary are left out. */
  const bySurah = pairsBySurah(found.filter(keptPair));
  const foundBySurah = pairsBySurah(found);

  /** A page for every pair of surahs a surah-order book names ayat in, the engine's or not: the book's cards count on it. */
  function withBookPages(pairs: SurahPair[]): SurahPair[] {
    const counts = new Map(pairs.map(pair => [`${pair.a}:${pair.b}`, pair]));
    for (const link of TANASUB_LINKS) {
      const key = `${link.a}:${link.b}`;
      const pair = counts.get(key) ?? { a: link.a, b: link.b, count: 0 };
      counts.set(key, { ...pair, count: pair.count + link.pairs.length });
    }
    return [...counts.values()].sort((p, q) => p.a - q.a || p.b - q.b);
  }

  /** Every surah pair with enough kept ayah pairs to get its own page. */
  const listedPairs = withBookPages(surahPairs(bySurah));
  /** Review still lists every page the engine finds, so a page whose cards were all left out can be looked at again. */
  const reviewPairs = withBookPages(surahPairs(foundBySurah));

  const LEVELS = ['exact', 'letters', 'lemma', 'root'];
  const kindOf = (level: string): MarkKind => (level === 'root' ? 'related' : level === 'lemma' ? 'root' : 'exact');

  /** A word matched in two pairs of a range keeps one link, so tapping any of its partners lights them all. Strongest matches come first. */
  function wordMarks(pairs: AyahPair[]) {
    const marks = new Map<string, { kind: ReturnType<typeof kindOf>; link: string }>();
    const columns = pairs.flatMap((pair, p) => pair.columns.map((column, c) => ({ ...column, id: `${p}-${c}` })))
      .sort((x, y) => LEVELS.indexOf(x.level ?? '') - LEVELS.indexOf(y.level ?? ''));
    for (const column of columns) {
      const [a, b] = [`${column.a.key}:${column.a.index}`, `${column.b.key}:${column.b.index}`];
      const link = marks.get(a)?.link ?? marks.get(b)?.link ?? column.id;
      // Root-only matches are marked lightly: words sharing a root can differ in meaning («بين» and «بيان»).
      for (const word of [a, b]) if (!marks.has(word)) marks.set(word, { kind: kindOf(column.level ?? ''), link });
    }
    return marks;
  }

  /** A card side: every ayah from the first to the last its pairs hold (or `span`), or exactly the ayat a book names (`exact`). */
  function side(pairs: AyahPair[], which: 'a' | 'b', marks: ReturnType<typeof wordMarks>, span?: [number, number], exact = false): CardSide {
    const surah = surahOf(pairs[0][which]);
    const numbers = pairs.map(pair => ayahOf(pair[which]));
    const [from, to] = span ?? [Math.min(...numbers), Math.max(...numbers)];
    const shown = exact ? [...new Set(numbers)].sort((p, q) => p - q) : Array.from({ length: to - from + 1 }, (_, i) => from + i);
    const ayat = shown.map(number => {
      const key = `${surah}:${number}`;
      const list = words.get(key) ?? [];
      return { number, words: list, marks: Object.fromEntries(list.flatMap((_, index) => {
        const mark = marks.get(`${key}:${index}`);
        return mark ? [[index, mark]] : [];
      })) };
    });
    return { surah, ayah: shown[0], ayat };
  }

  const rangeId = (cardSide: CardSide) => `${cardSide.surah}:${cardSide.ayah}${cardSide.ayat.length > 1 ? `-${cardSide.ayat[cardSide.ayat.length - 1].number}` : ''}`;

  function card(pairs: AyahPair[], review: boolean): PairCard {
    const marks = wordMarks(pairs);
    const span = joinSpans.get(pairs);
    const sides: PairCard['sides'] = [side(pairs, 'a', marks, span?.[0]), side(pairs, 'b', marks, span?.[1])];
    const group = pairs.find(pair => pair.group)?.group;
    const verdict = review && pairs.length === 1 ? verdictFor(pairs[0].a, pairs[0].b) : undefined;
    return {
      id: pairs.length === 1 ? `${pairs[0].a}|${pairs[0].b}` : `${rangeId(sides[0])}|${rangeId(sides[1])}`,
      ...(group ? { group } : {}),
      ...(span ? { span } : {}),
      ...(verdict ? { verdict } : {}),
      ...(pairs.length > 1 ? { pairs: pairs.map(pair => ({ id: `${pair.a}|${pair.b}`, ...(review && verdictFor(pair.a, pair.b) ? { verdict: verdictFor(pair.a, pair.b) } : {}) })) } : {}),
      sides,
    };
  }

  /** One shared ayah against several far partners, as one card opening on its first partner. */
  function manyCard(pairs: AyahPair[], shared: 'a' | 'b', review: boolean): PairCard {
    const many = shared === 'a' ? 'b' : 'a';
    const first = card([pairs[0]], review);
    const reference = (key: string) => key.split(':')[1];
    const ids = { [shared]: pairs[0][shared], [many]: `${surahOf(pairs[0][many])}:${pairs.map(pair => reference(pair[many])).join(',')}` };
    return {
      ...first,
      verdict: undefined,
      id: `${ids.a}|${ids.b}`,
      group: pairs.find(pair => pair.group)?.group,
      pairs: pairs.map(pair => ({ id: `${pair.a}|${pair.b}`, ...(review && verdictFor(pair.a, pair.b) ? { verdict: verdictFor(pair.a, pair.b) } : {}) })),
      many: { side: many === 'a' ? 0 : 1, options: pairs.map(pair => {
        const marks = wordMarks([pair]);
        return { id: `${pair.a}|${pair.b}`, ayah: side([pair], many, marks).ayat[0], shared: side([pair], shared, marks).ayat[0] };
      }) },
    };
  }

  /** A surah-order book's card: exactly the ayat its quote names, every word the two sides share marked, the link's key as `book`. */
  function bookCard(link: TanasubLink): PairCard {
    const ayah = (key: string) => {
      const found = corpusAyat.get(key);
      if (!found) throw new Error(`compare cards: ${key} of the surah-order link into ${link.link} is not in the corpus`);
      return found;
    };
    const pairs: AyahPair[] = link.pairs.map(([a, b]) => ({ a, b, columns: inPhrases(a, b, pairColumns(ayah(a), ayah(b)))
      .map(([i, j, level]) => ({ a: { key: a, index: i }, b: { key: b, index: j }, level })) }));
    const marks = wordMarks(pairs);
    const sides: PairCard['sides'] = [side(pairs, 'a', marks, undefined, true), side(pairs, 'b', marks, undefined, true)];
    return {
      // As the reader decodes it (compareCards.ts rangeCard): the first and last ayat of each side.
      id: pairs.length === 1 ? `${pairs[0].a}|${pairs[0].b}` : `${rangeId(sides[0])}|${rangeId(sides[1])}`,
      book: link.link,
      ...(pairs.length > 1 ? { pairs: pairs.map(pair => ({ id: `${pair.a}|${pair.b}` })) } : {}),
      sides,
    };
  }

  /**
   * The tree of a surah-order book's card (owner 2026-11-20: only meaningful trees): one pair of ayat that share a run of two
   * words or more in the same order, at least one of them a content word (with a root), so «ألا إن» alone grows none. The run is
   * the trunk on each side. A card of several pairs, or of ayat the book joins by meaning only, stays its two ayat.
   */
  function tanasubTrees(): Record<number, [PhraseOccurrence, PhraseOccurrence]> {
    return Object.fromEntries(TANASUB_LINKS.flatMap(link => {
      if (link.pairs.length !== 1) return [];
      const [a, b] = link.pairs[0].map(key => corpusAyat.get(key)!);
      const columns = pairColumns(a, b).sort((x, y) => x[0] - y[0]);
      let best: CompactColumn[] = [];
      let run: CompactColumn[] = [];
      for (const column of columns) {
        const last = run[run.length - 1];
        run = last && column[0] === last[0] + 1 && column[1] === last[1] + 1 ? [...run, column] : [column];
        if (run.length > best.length) best = run;
      }
      if (best.length < 2 || !best.some(([i]) => a.roots?.[i])) return [];
      const span = (ayah: BranchAyah, side: 0 | 1): PhraseOccurrence => ({ key: ayah.key, start: best[0][side], end: best[best.length - 1][side] + 1 });
      return [[link.link, [span(a, 0), span(b, 1)]]];
    }));
  }

  /** The ayah pairs a card holds. */
  const pairIds = (card: PairCard) => card.pairs?.map(pair => pair.id) ?? [card.id];

  /** Single pairs that share an ayah, largest groups first; a pair joins one group only. */
  function manyGroups(singles: AyahPair[]) {
    const candidates = (['a', 'b'] as const).flatMap(shared => {
      const byAyah = new Map<string, AyahPair[]>();
      for (const pair of singles) byAyah.set(pair[shared], [...(byAyah.get(pair[shared]) ?? []), pair]);
      return [...byAyah.values()].map(pairs => ({ shared, pairs }));
    });
    const used = new Set<AyahPair>();
    return candidates.sort((p, q) => q.pairs.length - p.pairs.length).flatMap(({ shared, pairs }) => {
      const free = pairs.filter(pair => !used.has(pair));
      if (free.length < 2) return [];
      free.forEach(pair => used.add(pair));
      return [{ shared, pairs: free }];
    });
  }

  /** Whether a run's two sides share an ayah, which only a surah compared with itself can do. */
  function overlaps(chain: AyahPair[]) {
    const span = (side: 'a' | 'b') => [Math.min(...chain.map(pair => ayahOf(pair[side]))), Math.max(...chain.map(pair => ayahOf(pair[side])))];
    const [[a, b], [c, d]] = [span('a'), span('b')];
    return chain.length > 1 && a <= d && c <= b;
  }

  /** The similar ayah pairs of two surahs as cards, lower surah first, in mushaf order. Kept pairs that continue each other become one
   *  range card, and an ayah paired with several far ones becomes one card (docs/plans/curated-passage-comparisons.md).
   *  `review` also shows the pairs curation left out, each with its verdict. */
  function pairCards(x: number, y: number, review = false): PairCard[] {
    const pairs = pairsFor(review ? foundBySurah : bySurah, x, y);
    const alone = (pair: AyahPair) => !!verdictFor(pair.a, pair.b)?.alone;
    const kept = pairs.filter(keptPair);
    // A surah with itself: a refrain repeated word for word is one card (its first place against the others), kept apart from
    // the runs, and a run whose two sides overlap (6:76-77 with 6:77-78) is split back into its pairs.
    const refrain = (pair: AyahPair) => x === y && words.get(pair.a)?.join(' ') === words.get(pair.b)?.join(' ');
    const runs = pairChains(kept.filter(pair => !alone(pair) && !refrain(pair)))
      .flatMap(chain => x === y && overlaps(chain) ? chain.map(pair => [pair]) : [chain]);
    const chains = [...joinCurated(runs), ...kept.filter(refrain).map(pair => [pair])];
    const singles = chains.filter(chain => chain.length === 1).map(chain => chain[0]);
    const groups = [...manyGroups(singles.filter(refrain)), ...manyGroups(singles.filter(pair => !refrain(pair)))];
    const grouped = new Set(groups.flatMap(group => group.pairs));
    const order = (pair: AyahPair) => [keyOrder(pair.a), keyOrder(pair.b)];
    const books = tanasubLinksFor(x, y).map(bookCard);
    // Card rules (owner 2026-11-20): our card that a book card already holds gives way to the book's.
    const named = new Set(books.flatMap(pairIds));
    const ours = [
      ...chains.filter(chain => !grouped.has(chain[0])).map(chain => ({ at: chain[0], build: () => card(chain, review) })),
      ...kept.filter(alone).map(pair => ({ at: pair, build: () => card([pair], review) })),
      ...pairs.filter(pair => !keptPair(pair)).map(pair => ({ at: pair, build: () => card([pair], review) })),
      ...groups.map(group => ({ at: group.pairs[0], build: () => manyCard(group.pairs, group.shared, review) })),
    ].sort((p, q) => order(p.at)[0] - order(q.at)[0] || order(p.at)[1] - order(q.at)[1]).map(entry => entry.build())
      .filter(card => !pairIds(card).every(id => named.has(id)));
    const first = (card: PairCard) => card.sides.map(cardSide => cardSide.surah * 1000 + cardSide.ayat[0].number);
    return [...ours, ...books].sort((p, q) => first(p)[0] - first(q)[0] || first(p)[1] - first(q)[1]);
  }

  function storedCard(card: PairCard) {
    const links = new Map<string, number>();
    // A single pair a reader left out shows only in review (`x`); range and one-to-many cards hold kept pairs only.
    const hidden = !card.book && !card.pairs && !compareVerdicts[card.id]?.keep;
    const base = { p: card.pairs?.map(pair => pair.id) ?? [card.id], ...(card.group && !hiddenTrees.has(card.group) ? { g: card.group } : {}), ...(card.book ? { k: card.book, a: card.sides.map(cardSide => cardSide.ayat.map(item => item.number)) } : {}), ...(card.span ? { s: card.span } : {}), ...(hidden ? { x: 1 } : {}) };
    if (card.many) return { ...base, n: card.many.side, o: card.many.options.map(option => [encodeAyat([option.shared], links), encodeAyat([option.ayah], links)]) };
    return { ...base, m: card.sides.map(side => encodeAyat(side.ayat, links)) };
  }

  /** Every card of every page: pair ids, tree link and word marks. The reader joins back the ayah text and the verdicts. */
  function buildCompareCards() {
    const cards = Object.fromEntries(reviewPairs.map(({ a, b }) => [`${a}:${b}`, pairCards(a, b, true).map(storedCard)]));
    return { listed: listedPairs, review: reviewPairs, cards };
  }
  return {tanasubTrees,buildCompareCards};
}
