import virtueSkip from '../data/tarajim/virtueQuizSkip.json';
import { bareName } from '../tarajimLine';
import { plain, nameOf } from './personName';
import { fixedOrder, shuffle, type Random } from './random';
import { pageSources, saidBy, type PersonFact } from '../tarajim';

const SKIP: Record<string, string> = virtueSkip.skip;
const SHARERS: Record<string, { people: string[] }> = virtueSkip.sharers;
function mentions(quote: string, name: string) {
  let named = namedBy.get(name);
  if (!named) {
    const escaped = bareName(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const spelling = escaped.replace(/ي$/u, '[يى]');
    namedBy.set(name, named = new RegExp(`(?:^|[\\s«(])[وفبلك]?${spelling}ا?(?=$|[\\s،.:؛»)!؟])`, 'u'));
  }
  return named.test(bareName(quote));
}
const namedBy = new Map<string, RegExp>();

function namesOf(name: string, aliases: string[], father?: string) {
  const first = plain(name).split(/\s+/);
  const own = first[0] === 'عبد' ? first.slice(0, 2).join(' ') : first[0];
  const fatherWords = father ? plain(father).split(/\s+/) : [];
  const fathers = [fatherWords.join(' '), ...fatherWords.slice(1).map((_, k) => fatherWords.slice(k, k + 2).join(' '))].filter(Boolean);
  const forms = (text: string) => {
    const bare = bareName(text);
    const kunya = bare.match(/^(?:ابو|ابا|ابي|ام) (.+)$/u);
    return kunya ? ['ابو', 'ابا', 'ابي', 'ام'].map(k => `${k} ${kunya[1]}`) : [bare];
  };
  const bareOwn = /^ال\S{3,}$/u.test(own) ? [own.slice(2)] : [];
  return [own, ...bareOwn, ...fathers.flatMap(father => [`ابن ${father}`, `بن ${father}`, `بنت ${father}`]),
    ...aliases.flatMap(forms)].map(bareName);
}

type Person = { slug: string; name: string; sex?: string };
type Praise = { id?: string; text: string; by: string[]; disputed?: boolean; anonymous?: boolean };

export function virtueChoices<T extends Person>(person: T, people: T[], fatherKey: (p: T) => string, virtue: Praise, aliases: string[], father?: string): T[] {
  const quote = virtue.text;
  const names = namesOf(person.name, aliases, father);
  if (names.some(name => mentions(quote, name) || virtue.by.some(by => mentions(by, name)))) return [];
  if (/^(?:هذا|هذه)\s/u.test(bareName(quote)) || (virtue.id && SKIP[virtue.id]) || virtue.disputed || virtue.anonymous) return [];
  const sharers = new Set(virtue.id ? SHARERS[virtue.id]?.people : []);
  const counts = new Map<string, number>();
  for (const p of people) {
    const label = bareName(p.name);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return people.filter(p => counts.get(bareName(p.name)) === 1 && p.slug !== person.slug && !sharers.has(p.slug) && p.slug !== 'prophet-muhammad' && p.sex === person.sex
    && fatherKey(p) !== fatherKey(person)
    && !mentions(quote, plain(p.name).split(/\s+/)[0])
    && !virtue.by.some(by => bareName(by).startsWith(bareName(plain(p.name).split(/\s+/)[0]))));
}

export function virtueContent<T extends { slug: string; name: string }>(person: T, others: T[], virtue: PersonFact, random: Random) {
  return {
    promptArabic: `${virtue.by.length ? `${saidBy(virtue)} ` : ''}«${virtue.text}»\nفيمن قيل هذا؟`,
    choices: shuffle([person, ...fixedOrder(others, `${person.slug}:${virtue.text}`, other => other.slug).slice(0, 3)], random).map(p => ({ value: p.slug, labelArabic: nameOf(p) })),
    correctAnswer: person.slug,
    sources: pageSources(virtue.refs, { text: virtue.text, by: saidBy(virtue) }),
  };
}
