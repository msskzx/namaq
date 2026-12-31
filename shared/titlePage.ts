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

function litIn(text: string, fact: PersonFact, person: AppPerson) {
  const parts = nameParts(fact).filter(part => part !== text && text.includes(part));
  return parts.length > 0 ? parts : ownClause(text, person);
}

function passagesOf(fact: PersonFact, person: AppPerson): TitlePassage[] {
  const said = namePassages(fact);
  const lit = said.flatMap(each => litIn(bookText(each.text), fact, person));
  const each = fact.sentences ?? [];
  if (each.length !== fact.refs.length) return said.length > 0 ? [{ said, lit, refs: fact.refs, fact }] : [];
  return each.flatMap((sentence, at) => namePassages({ ...fact, sentences: [sentence] })
    .map(one => ({ said: [one], lit: litIn(bookText(one.text), fact, person), refs: [fact.refs[at]], fact })));
}

const sameWords = (one: TitlePassage, other: TitlePassage) => JSON.stringify([one.said, one.refs]) === JSON.stringify([other.said, other.refs]);

export function titleEntries(person: AppPerson): TitleEntry[] {
  const told: { names: CardName[]; passage: TitlePassage }[] = [];
  for (const name of cardNames(person).sort((a, b) => Number(a.shared) - Number(b.shared))) {
    for (const passage of name.facts.flatMap(fact => passagesOf(fact, person))) {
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
