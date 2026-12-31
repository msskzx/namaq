import { bookText, type Passage } from './bookText';
import type { AppPerson, PersonFact } from './tarajim';
import { bareName } from './tarajimLine';
import { cardNames, namePassages, nameParts, type CardName } from './tarajimNames';

type Refs = PersonFact['refs'];
export type TitlePassage = { said: Passage[]; lit: string[]; refs: Refs; fact: PersonFact };
export type TitleEntry = { names: CardName[]; passages: TitlePassage[] };

const TWO_WORD = new Set(['أبو', 'أم', 'عبد'].map(bareName));

function ownClause(text: string, person: AppPerson): string[] {
  const clauses = text.split(/، | (?=و)/u);
  if (clauses.length < 2) return [];
  const words = bareName(person.name).split(' ');
  const own = words.slice(0, TWO_WORD.has(words[0]) ? 2 : 1).join(' ');
  return clauses.filter(clause => `${bareName(clause).replace(/^و/u, '')} `.startsWith(`${own} `)).slice(0, 1);
}

function litIn(text: string, fact: PersonFact, person: AppPerson, name: CardName) {
  const all = nameParts(fact);
  const parts = all.filter(part => part !== text && text.includes(part));
  if (parts.length > 0) return parts;
  const own = ownClause(text, person);
  if (own.length > 0 || all.length < 2) return own;
  const title = new Set(name.name.split(' ').map(bareName));
  return text.split(/[^\p{L}\p{M}]+/u).filter(word => word && title.has(bareName(word)));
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

function passagesOf(fact: PersonFact, person: AppPerson, name: CardName): TitlePassage[] {
  const lit = (said: Passage) => litIn(bookText(said.text), fact, person, name);
  const refs = refsBySentence(fact, person, name);
  if (refs) return refs.flatMap((of, at) => namePassages({ ...fact, sentences: [fact.sentences![at]] }).map(one => ({ said: [one], lit: lit(one), refs: of, fact })));
  const said = namePassages(fact);
  return said.length > 0 ? [{ said, lit: said.flatMap(lit), refs: fact.refs, fact }] : [];
}

export const inPrintOrder = (refs: Refs) => [...refs].sort((a, b) => a.volume - b.volume || Number(a.page) - Number(b.page));
export const soughtIn = ({ said, lit }: TitlePassage) => lit[0] ?? bookText(said[0].text);

const sameWords = (one: TitlePassage, other: TitlePassage) => JSON.stringify([one.said, one.refs]) === JSON.stringify([other.said, other.refs]);

export function titleEntries(person: AppPerson): TitleEntry[] {
  const told: { names: CardName[]; passage: TitlePassage }[] = [];
  for (const name of cardNames(person).sort((a, b) => Number(a.shared) - Number(b.shared))) {
    for (const passage of name.facts.flatMap(fact => passagesOf(fact, person, name))) {
      const seen = told.find(each => sameWords(each.passage, passage));
      if (!seen) told.push({ names: [name], passage });
      else if (!seen.names.includes(name)) {
        seen.names.push(name);
        seen.passage.lit.push(...passage.lit);
      }
    }
  }
  const entries: TitleEntry[] = [];
  for (const { names, passage } of told) {
    const last = entries.at(-1);
    if (last && last.names.length === names.length && names.every(name => last.names.includes(name))) last.passages.push(passage);
    else entries.push({ names, passages: [passage] });
  }
  return entries;
}
