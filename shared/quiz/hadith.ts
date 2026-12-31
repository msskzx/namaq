import { bare, plain, shownName, type ChainAsk } from './chainPool';
import { hadithDirectory } from '../hadith/directory';
import { compilerOf, recordName, type AppForty, type FortyEntry, type FortyRecord, type HadithUnitView } from '../hadith';
import { SOURCES } from '../sources';
import { num } from '../quran/arabicNumber';
import { fixedOrder, shuffle, type Random } from './random';
import { GOES_ON, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { sayingOpening } from '../hadith/fortyText';
import type { QuizSource } from './sources';
import { pool } from './poolReader';

export const HADITH_NARRATOR = 'HADITH_NARRATOR';
export const HADITH_NARRATOR_NAME = 'من راوي الحديث؟';
export const HADITH_COMPLETE = 'HADITH_COMPLETE';
export const HADITH_COMPLETE_NAME = 'أكمل الحديث';
const CHOICES = 4;

const bukhari = (): { entry: FortyEntry; record: FortyRecord }[] =>
  hadithDirectory().forty.entries.filter(entry => !entry.partial && !entry.source).flatMap(entry =>
    entry.records.filter(record => record.book === 'bukhari' && !record.partial && record.isnadEnd).map(record => ({ entry, record })));

const sayingOf = (record: FortyRecord) => {
  const text = record.text.slice(record.isnadEnd);
  const end = text.lastIndexOf('»');
  return end > 0 ? text.slice(0, end + 1) : text;
};

const shamela = (book: keyof AppForty['books'], id: number) => `https://shamela.ws/book/${hadithDirectory().forty.books[book].shamela}/${id}`;
export const compiledSource = (entry: FortyEntry): QuizSource => {
  const { book, name } = compilerOf(entry);
  return { book: hadithDirectory().forty.books[book].title, author: name, at: `${entry.heading}، ${entry.volume ? `ج ${num(entry.volume)}، ` : ''}ص ${num(entry.pages[entry.pages.length - 1])}`, url: shamela(book, entry.shamela), read: { book: 'forty', n: entry.n } };
};
export const recordSource = (record: FortyRecord): QuizSource => ({ book: hadithDirectory().forty.books[record.book].title, at: `رقم ${num(record.number)}${record.route ? ` (${record.route})` : ''}، ج ${num(record.volume)}، ص ${num(record.pages[0])}`, url: shamela(record.book, record.shamela),
  ...((record.book === 'bukhari' || record.book === 'muslim') && { read: { book: record.book, n: record.number } }) });
const sources = (entry: FortyEntry, record: FortyRecord): QuizSource[] => [recordSource(record), compiledSource(entry)];

function choose(key: string, family: string, promptArabic: string, right: string, wrong: string[], sources: QuizSource[], entry: FortyEntry, random: Random): ChoiceQuestion | null {
  const others = [...new Map(wrong.filter(label => bare(label) !== bare(right)).map(label => [bare(label), label])).values()];
  if (others.length < CHOICES - 1) return null;
  const choices = shuffle([right, ...fixedOrder(others, `${family}:${key}`, bare).slice(0, CHOICES - 1)], random);
  return {
    key: `${family}:${key}`,
    family,
    promptArabic,
    choices: choices.map((label, i) => ({ value: String(i), labelArabic: label })),
    correctAnswer: String(choices.indexOf(right)),
    sources,
    look: { view: 'hadith', mark: entry.n },
    evidence: { claimKeys: [] },
  };
}

const namesOf = (companion: string) => [companion, companion.replace(/^عبد الله بن /, 'ابن '), companion.replace(/^(أبو|أبي) /, '')].map(bare);

export function narratorQuestions(random: Random): ChoiceQuestion[] {
  const all = bukhari();
  return shuffle(all.flatMap(({ entry, record }) => {
    const saying = sayingOf(record);
    if (namesOf(entry.companion).some(name => bare(saying).includes(name))) return [];
    const also = new Set([entry.companion, ...(entry.alsoFrom ?? [])].map(bare));
    const wrong = all.map(other => other.entry.companion).filter(name => !also.has(bare(name)));
    const question = choose(`${record.number}`, HADITH_NARRATOR, `${saying}\nعن أي صحابي روى البخاري هذا الحديث؟`, entry.companion, wrong, sources(entry, record), entry, random);
    return question ? [{ ...question, promptWords: [{ words: sayingOpening(record, saying) }] }] : [];
  }), random);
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
    const wrong = fixedOrder(all.filter(other => other.record !== record), `${record.number}`, other => `${other.record.number}`)
      .filter(other => !seen.has(bare(other.end)) && seen.add(bare(other.end))).slice(0, CHOICES - 1);
    const question = choose(`${record.number}`, HADITH_COMPLETE, `${start}${GOES_ON}»`, end, wrong.map(other => other.end), sources(entry, record), entry, random);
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

const chainOf = (record: FortyRecord) => {
  const nodes = (record.isnad?.nodes ?? []).filter(node => node.id !== 'c').sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  return nodes.map(node => ({ name: node.label, by: record.isnad!.edges.find(edge => edge.from === node.id)?.label ?? '' }));
};

type Chain = { entry: FortyEntry; record: FortyRecord; chain: ReturnType<typeof chainOf> };
let chainList: Chain[] | undefined;
const chains = () => (chainList ??= bukhari().flatMap(({ entry, record }) => (record.isnad ? [{ entry, record, chain: chainOf(record) }] : [])));

function chainQuestion([which, at, wrong]: ChainAsk, random: Random): ChoiceQuestion {
  const { entry, record, chain } = chains()[which];
  const shown = chain.map((each, i) => `${plain(each.by)} ${i === at ? '…' : plain(each.name)}`).join('، ');
  return choose(`${record.number}:${at}`, HADITH_CHAIN, `${recordName(record, num)}:\n${shown}\nمن حدّث به في موضع «…»؟`, shownName(chain[at].name), wrong,
    sources(entry, record), entry, random)!;
}

export const chainQuestions = (random: Random, limit = Infinity): ChoiceQuestion[] =>
  shuffle(pool('hadithChain'), random).slice(0, limit).map(ask => chainQuestion(ask, random));

export const hadithChainQuiz: ChoiceKind = {
  id: HADITH_CHAIN,
  name: HADITH_CHAIN_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => chainQuestions(random, limit),
  count: () => pool('hadithChain').length,
};

export function unitSource(unit: Pick<HadithUnitView, 'book' | 'compiler' | 'kitab' | 'bab'>): QuizSource {
  const listed = SOURCES.find(source => source.title.ar === unit.book);
  const at = [unit.kitab, unit.bab].filter(Boolean).join('، ');
  return {
    book: unit.book, ...(unit.compiler && { author: unit.compiler }), ...(at && { at }),
    ...(listed && { url: listed.link.url, ...(listed.edition && { edition: listed.edition }) }),
  };
}
