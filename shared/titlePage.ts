import type { Passage } from './bookText';
import { markless, printedWords } from './quran/normalize';
import type { AppPerson, PersonFact } from './tarajim';
import { bareName } from './tarajimLine';
import { ENTRY_NUMBER, cardNames, namePassages, nameParts, type CardName } from './tarajimNames';

type Refs = PersonFact['refs'];
export type TitlePassage = { said: Passage[]; lit: string[]; sought: string; fact: PersonFact };
export type TitleEntry = { names: CardName[]; passages: TitlePassage[] };

const TWO_WORD = new Set(['أبو', 'أم', 'عبد'].map(bareName));

const words = (text: string) => text.split(' ');

function ownClause(text: string, person: AppPerson): string[] {
  const bare = words(bareName(person.name));
  const name = bare.slice(0, TWO_WORD.has(bare[0]) ? 2 : 1);
  for (const clause of text.split(/، |\. | (?=و)/u)) {
    const said = words(clause);
    const at = said.findIndex((_, i) => name.every((word, k) => bareName(said[i + k] ?? '').replace(/^و/u, '') === word));
    const own = said.slice(at).join(' ');
    if (at >= 0) return own === text ? [] : [own];
  }
  return [];
}

const JOINED = /^[وفبلك]/u;

function ownWords(text: string, name: CardName): string[] {
  const said = printedWords(text);
  const title = printedWords(name.name).map(({ word }) => word);
  if (said.length === title.length) return [];
  for (const joined of [false, true]) {
    const at = said.findIndex((_, i) => title.every((word, k) => (k === 0 && joined ? said[i].word.replace(JOINED, '') : said[i + k]?.word) === word));
    if (at < 0) continue;
    const from = said[at].from + (joined ? markless(said[at].printed).place(1, 2)[0] : 0);
    const { to } = said[at + title.length - 1];
    return [text.slice(from, text[to] === '-' ? to + 1 : to)];
  }
  return [];
}

function litIn(text: string, fact: PersonFact, person: AppPerson, name: CardName) {
  const named = ownWords(text, name);
  if (named.length > 0) return named;
  const all = nameParts(fact);
  const parts = all.filter(part => part !== text && text.includes(part));
  if (parts.length > 0) return parts;
  const own = ownClause(text, person);
  if (own.length > 0 || all.length < 2) return own;
  const title = new Set(words(name.name).map(bareName));
  return words(text).filter(word => title.has(bareName(word)));
}

const PRINTED_ON: Readonly<Record<string, readonly (readonly string[])[]>> = {
  'ubadah-ibn-al-samit title:naqib': [['1/252'], ['1/252'], ['5/5']],
  'fatimah-bint-muhammad title:sayyidat-nisa-ahl-al-jannah': [['5/126', '5/125'], ['5/123'], ['5/131']],
};

function refsBySentence(fact: PersonFact, person: AppPerson, name: CardName): Refs[] | undefined {
  const pages = PRINTED_ON[`${person.slug} ${name.key}`];
  if (pages) return pages.map(each => each.map(page => fact.refs.find(ref => `${ref.volume}/${ref.page}` === page)!));
  return fact.sentences?.length === fact.refs.length ? fact.refs.map(ref => [ref]) : undefined;
}

function toldBy(fact: PersonFact, person: AppPerson, name: CardName): TitlePassage[] {
  const texts = [...new Set(fact.sentences ?? [])].filter(text => namePassages({ ...fact, sentences: [text] }).length > 0).map(text => text.replace(ENTRY_NUMBER, ''));
  if (texts.length === 0) return [];
  const lit = texts.flatMap(text => litIn(text, fact, person, name));
  return [{ said: namePassages(fact), lit, sought: texts[0], fact: { ...fact, text: texts[0] } }];
}

function passagesOf(fact: PersonFact, person: AppPerson, name: CardName): TitlePassage[] {
  const refs = refsBySentence(fact, person, name);
  if (!refs) return toldBy(fact, person, name);
  return refs.flatMap((of, at) => toldBy({ ...fact, refs: of, sentences: [fact.sentences![at]] }, person, name));
}

export const inPrintOrder = (refs: Refs) => [...refs].sort((a, b) => a.volume - b.volume || Number(a.page) - Number(b.page));

const sameWords = (one: TitlePassage, other: TitlePassage) => JSON.stringify([one.said, one.fact.refs]) === JSON.stringify([other.said, other.fact.refs]);

export function titleEntries(person: AppPerson): TitleEntry[] {
  const printed: { names: CardName[]; passage: TitlePassage }[] = [];
  for (const name of cardNames(person).sort((a, b) => Number(a.shared) - Number(b.shared))) {
    for (const passage of name.facts.flatMap(fact => passagesOf(fact, person, name))) {
      const seen = printed.find(each => sameWords(each.passage, passage));
      if (!seen) printed.push({ names: [name], passage });
      else if (!seen.names.includes(name)) {
        seen.names.push(name);
        seen.passage.lit.push(...passage.lit);
      }
    }
  }
  const entries: TitleEntry[] = [];
  for (const { names, passage } of printed) {
    const last = entries.at(-1);
    if (last && last.names.length === names.length && names.every(name => last.names.includes(name))) last.passages.push(passage);
    else entries.push({ names, passages: [passage] });
  }
  return entries;
}
