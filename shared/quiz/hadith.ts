import fortyData from '../data/hadith/forty.json';
import { compilerOf, recordName, type AppForty, type FortyEntry, type FortyRecord, type HadithUnitView } from '../hadith';
import { SOURCES } from '../sources';
import { num } from '../quran/arabicNumber';
import { shuffle, type Random } from './random';
import { GOES_ON, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { narratorWords, sayingOpening } from '../hadith/fortyText';
import { uniqueSources, type QuizSource } from './sources';
import { POOLS } from './poolData';

export const HADITH_NARRATOR = 'HADITH_NARRATOR';
export const HADITH_NARRATOR_NAME = 'من راوي الحديث؟';
export const HADITH_COMPLETE = 'HADITH_COMPLETE';
export const HADITH_COMPLETE_NAME = 'أكمل الحديث';
const CHOICES = 4;

const FORTY = fortyData as AppForty;
const bare = (text: string) => text.replace(/[ً-ْٰ]/g, '').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim();

const bukhari = (): { entry: FortyEntry; record: FortyRecord }[] =>
  FORTY.entries.filter(entry => !entry.partial && !entry.source).flatMap(entry =>
    entry.records.filter(record => record.book === 'bukhari' && !record.partial && record.isnadEnd).map(record => ({ entry, record })));

const sayingOf = (record: FortyRecord) => {
  const text = record.text.slice(record.isnadEnd);
  const end = text.lastIndexOf('»');
  return end > 0 ? text.slice(0, end + 1) : text;
};

const shamela = (book: keyof AppForty['books'], id: number) => `https://shamela.ws/book/${FORTY.books[book].shamela}/${id}`;
export const compiledSource = (entry: FortyEntry): QuizSource => {
  const { book, name } = compilerOf(entry);
  return { book: FORTY.books[book].title, author: name, at: `${entry.heading}، ص ${num(entry.pages[entry.pages.length - 1])}`, url: shamela(book, entry.shamela) };
};
export const recordSource = (record: FortyRecord): QuizSource => ({ book: FORTY.books[record.book].title, at: `رقم ${num(record.number)}${record.route ? ` (${record.route})` : ''}، ج ${num(record.volume)}، ص ${num(record.pages[0])}`, url: shamela(record.book, record.shamela) });
const sources = (entry: FortyEntry, record: FortyRecord): QuizSource[] => [recordSource(record), compiledSource(entry)];

function choose(key: string, family: string, promptArabic: string, right: string, wrong: string[], cited: { sources: QuizSource[]; whose?: (label: string) => { line: string; sources: QuizSource[] } | undefined }, entry: FortyEntry, random: Random): ChoiceQuestion | null {
  const others = [...new Map(wrong.filter(label => bare(label) !== bare(right)).map(label => [bare(label), label])).values()];
  if (others.length < CHOICES - 1) return null;
  const choices = shuffle([right, ...shuffle(others, random).slice(0, CHOICES - 1)], random);
  const whose = choices.flatMap((label, i) => { const each = cited.whose?.(label); return each ? [[i, each] as const] : []; });
  return {
    key: `${family}:${key}`,
    family,
    promptArabic,
    choices: choices.map((label, i) => ({ value: String(i), labelArabic: label })),
    correctAnswer: String(choices.indexOf(right)),
    sources: uniqueSources([...cited.sources, ...whose.flatMap(([, each]) => each.sources)]),
    ...(whose.length && { whereOf: Object.fromEntries(whose.map(([i, each]) => [String(i), each.line])) }),
    look: { view: 'hadith', mark: entry.n },
    evidence: { claimKeys: [] },
  };
}

const namesOf = (companion: string) => [companion, companion.replace(/^عبد الله بن /, 'ابن '), companion.replace(/^(أبو|أبي) /, '')].map(bare);

export function narratorQuestions(random: Random): ChoiceQuestion[] {
  const all = bukhari();
  const narrates = (companion: string) => {
    const his = all.filter(other => bare(other.entry.companion) === bare(companion));
    const numbers = [...new Set(his.map(other => other.entry.n))].sort((a, b) => a - b);
    return numbers.length ? { line: `راوي ${numbers.length > 1 ? 'الأحاديث' : 'الحديث'} ${numbers.map(n => num(n)).join('، ')} من الأربعين`, sources: his.map(other => recordSource(other.record)) } : undefined;
  };
  return shuffle(all.flatMap(({ entry, record }) => {
    const saying = sayingOf(record);
    if (namesOf(entry.companion).some(name => bare(saying).includes(name))) return [];
    const also = new Set([entry.companion, ...(entry.alsoFrom ?? [])].map(bare));
    const wrong = all.map(other => other.entry.companion).filter(name => !also.has(bare(name)));
    const question = choose(`${record.number}`, HADITH_NARRATOR, `${saying}\nعن أي صحابي روى البخاري هذا الحديث؟`, entry.companion, wrong, { sources: sources(entry, record), whose: narrates }, entry, random);
    return question ? [{ ...question, promptWords: [{ words: sayingOpening(record, saying) }], witness: narratorWitness(record) }] : [];
  }), random);
}

export function narratorWitness(record: FortyRecord): ChoiceQuestion['witness'] {
  const cut = narratorWords(record);
  return cut && { source: recordName(record, num), ...cut };
}

function ending(record: FortyRecord) {
  const saying = sayingOf(record);
  const words = saying.replace(/[«»]/g, '').replace(/[.،:]+$/, '').trim().split(/\s+/);
  if (words.length < 6) return null;
  const start = saying.replace(/»$/, '').trim().split(/\s+/).slice(0, -2).join(' ');
  const end = words.slice(-2).join(' ');
  return bare(start).includes(bare(end)) ? null : { start, end };
}

export function completeQuestions(random: Random): ChoiceQuestion[] {
  const all = bukhari().flatMap(item => { const end = ending(item.record); return end ? [{ ...item, ...end }] : []; });
  return shuffle(all.flatMap(({ entry, record, start, end }) => {
    const seen = new Set([bare(end)]);
    const wrong = shuffle(all.filter(other => other.record !== record), random)
      .filter(other => !seen.has(bare(other.end)) && seen.add(bare(other.end))).slice(0, CHOICES - 1);
    const whose = (label: string) => { const other = wrong.find(each => each.end === label); return other && { line: `آخر ${recordName(other.record, num)}`, sources: [recordSource(other.record)] }; };
    const question = choose(`${record.number}`, HADITH_COMPLETE, `${start}${GOES_ON}»`, end, wrong.map(other => other.end), { sources: sources(entry, record), whose }, entry, random);
    return question ? [{ ...question, promptWords: [{ words: sayingOpening(record, start) }, { mark: `${GOES_ON}»` }] }] : [];
  }), random);
}

export const hadithNarratorQuiz: ChoiceKind = {
  id: HADITH_NARRATOR,
  name: HADITH_NARRATOR_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => narratorQuestions(random).slice(0, limit),
  count: () => narratorQuestions(Math.random).length,
};

export const hadithCompleteQuiz: ChoiceKind = {
  id: HADITH_COMPLETE,
  name: HADITH_COMPLETE_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => completeQuestions(random).slice(0, limit),
  count: () => completeQuestions(Math.random).length,
};

export const HADITH_CHAIN = 'HADITH_CHAIN';
export const HADITH_CHAIN_NAME = 'من حدّث به؟';

const nameKey = (name: string) => bare(name).replace(/[أإآٱ]/g, 'ا');
const plain = (text: string) => text.replace(/[ً-ْٰ]/g, '');
const shownName = (name: string) => plain(name).replace(/^(?:أبي|أبا) /, 'أبو ');
const ownFather = (name: string) => /^(?:أبي|أبيه)$/.test(shownName(name));

const telling = (name: string) => nameKey(name).split(' ').filter(word => !/^(?:بن|ابن|ابو|ابي|ابا|هو)$/.test(word));
const maySame = (a: string, b: string) => {
  const [x, y] = [telling(a), telling(b)];
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  return short.length > 0 && short.every(word => long.includes(word));
};

const chainOf = (record: FortyRecord) => {
  const nodes = (record.isnad?.nodes ?? []).filter(node => node.id !== 'c').sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  return nodes.map(node => ({ name: node.label, by: record.isnad!.edges.find(edge => edge.from === node.id)?.label ?? '' }));
};

type Chain = { entry: FortyEntry; record: FortyRecord; chain: ReturnType<typeof chainOf> };
let chainList: Chain[] | undefined;
const chains = () => (chainList ??= bukhari().flatMap(({ entry, record }) => (record.isnad ? [{ entry, record, chain: chainOf(record) }] : [])));

export type ChainAsk = [chain: number, at: number, wrong: string[]];

export function chainAsks(): ChainAsk[] {
  const all = chains();
  return all.flatMap(({ entry, record, chain }, which) => {
    const told = bare(entry.records.map(each => each.text).join(' ')).replace(/[أإآٱ]/g, 'ا');
    return chain.slice(1, -1).flatMap((link, k) => {
      const at = k + 1;
      if (ownFather(link.name)) return [];
      const near = (spread: number) => all.filter(other => other.record !== record)
        .flatMap(other => other.chain.slice(Math.max(1, at - spread), Math.min(other.chain.length - 1, at + spread + 1)).map(each => each.name))
        .filter(name => !ownFather(name) && !chain.some(own => maySame(own.name, name)) && !told.includes(nameKey(name)));
      const pool = near(1).length >= CHOICES - 1 ? near(1) : near(chain.length);
      const wrong = pool.filter((name, i) => pool.findIndex(other => maySame(other, name)) === i).map(shownName);
      const right = bare(shownName(link.name));
      return new Set(wrong.map(bare).filter(label => label !== right)).size >= CHOICES - 1 ? [[which, at, wrong] as ChainAsk] : [];
    });
  });
}

function chainQuestion([which, at, wrong]: ChainAsk, random: Random): ChoiceQuestion {
  const { entry, record, chain } = chains()[which];
  const shown = chain.map((each, i) => `${plain(each.by)} ${i === at ? '…' : plain(each.name)}`).join('، ');
  return choose(`${record.number}:${at}`, HADITH_CHAIN, `${recordName(record, num)}:\n${shown}\nمن حدّث به في موضع «…»؟`, shownName(chain[at].name), wrong,
    { sources: sources(entry, record) }, entry, random)!;
}

export const chainQuestions = (random: Random, limit = Infinity): ChoiceQuestion[] =>
  shuffle(POOLS.hadithChain, random).slice(0, limit).map(ask => chainQuestion(ask, random));

export const hadithChainQuiz: ChoiceKind = {
  id: HADITH_CHAIN,
  name: HADITH_CHAIN_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => chainQuestions(random, limit),
  count: () => POOLS.hadithChain.length,
};

export function unitSource(unit: Pick<HadithUnitView, 'book' | 'compiler' | 'kitab' | 'bab'>): QuizSource {
  const listed = SOURCES.find(source => source.title.ar === unit.book);
  const at = [unit.kitab, unit.bab].filter(Boolean).join('، ');
  return {
    book: unit.book, ...(unit.compiler && { author: unit.compiler }), ...(at && { at }),
    ...(listed && { url: listed.link.url, ...(listed.edition && { edition: listed.edition }) }),
  };
}
