import { beginsCompound, namesApart } from '../quran/joinedNames';
import { printedWords } from '../quran/normalize';
import { askedForms, isAsked, wordForms, type AskedForm } from './words';

type NameWord = { forms: string[]; place: number };
type Match = { distance: number; field: number; place: number; inexact: number };

const FARTHEST = 8;
const INEXACT = { wholeText: 0, wholeWord: 1, unfinishedWord: 2 };
const RULES = ['distance', 'field', 'place', 'inexact'] as const satisfies readonly (keyof Match)[];

function nameWords(text: string): NameWord[] {
  let name = -1;
  let inName = false;
  return printedWords(text).map(printed => {
    const place = inName ? name * 2 + 1 : ++name * 2;
    inName = beginsCompound(printed.word);
    return { forms: [printed.word, ...wordForms(printed)], place };
  });
}

const askedNames = (query: string): AskedForm[][] => printedWords(query).map((word, at, all) => askedForms(word, at === all.length - 1));
const isWhole = ({ forms }: NameWord, asked: AskedForm[]) => asked.some(({ form }) => forms.includes(form));
const steps = (from: number, to: number) => Math.min(to > from ? to - from : from - to + 1, FARTHEST);

const before = (a: Match, b: Match) => RULES.reduce((order, rule) => order || a[rule] - b[rule], 0);
const best = (found: Match[]) => found.reduce<Match | null>((first, next) => (first && before(first, next) <= 0 ? first : next), null);

function inText(words: NameWord[], asked: AskedForm[][], field: number): Match | null {
  const spots = asked.map(forms => words.flatMap((word, at) => (isAsked(word.forms, forms) ? [at] : [])));
  let paths = spots[0].map(at => ({ at, first: at, distance: 0 }));
  for (const next of spots.slice(1)) {
    paths = next.flatMap(at => {
      const reached = paths.filter(path => path.at !== at).map(path => ({ at, first: path.first, distance: path.distance + steps(path.at, at) }));
      return reached.length ? [reached.reduce((near, path) => (path.distance < near.distance ? path : near))] : [];
    });
  }
  const last = asked[asked.length - 1];
  const exact = words.length === asked.length ? INEXACT.wholeText : INEXACT.wholeWord;
  return best(paths.map(({ at, first, distance }) => ({ distance, field, place: words[first].place, inexact: isWhole(words[at], last) ? exact : INEXACT.unfinishedWord })));
}

function acrossTexts(texts: { words: NameWord[]; field: number }[], asked: AskedForm[][]): Match | null {
  const each = asked.map(forms => best(texts.flatMap(({ words, field }) => inText(words, [forms], field) ?? [])));
  if (!each.every(found => found !== null)) return null;
  return { distance: FARTHEST * (asked.length - 1), field: Math.max(...each.map(({ field }) => field)), place: each[0].place, inexact: Math.max(INEXACT.wholeWord, each[each.length - 1].inexact) };
}

// see docs/adr/0041-one-search-finds-whole-words.md
export function nameSearch<Item extends object>(textsOf: (item: Item) => readonly (string | readonly string[] | undefined)[], weightOf: (item: Item) => number = () => 0) {
  const known = new WeakMap<Item, { words: NameWord[]; field: number }[]>();
  const wordsOf = (item: Item) => {
    let texts = known.get(item);
    if (!texts) known.set(item, (texts = textsOf(item).flatMap((text, field) => [text ?? []].flat().map(each => ({ words: nameWords(each), field })))));
    return texts;
  };
  const rank = (item: Item, asked: AskedForm[][]) => {
    const texts = wordsOf(item);
    return best(texts.flatMap(({ words, field }) => inText(words, asked, field) ?? [])) ?? acrossTexts(texts, asked);
  };
  return <Found extends Item>(items: readonly Found[], query: string): Found[] => {
    const ways = [query, namesApart(query)].filter(way => way !== null).map(askedNames);
    if (!ways[0].length) return [...items];
    return items
      .flatMap(item => { const found = best(ways.flatMap(asked => rank(item, asked) ?? [])); return found ? [{ item, found, weight: weightOf(item) }] : []; })
      .sort((a, b) => before(a.found, b.found) || b.weight - a.weight)
      .map(({ item }) => item);
  };
}
