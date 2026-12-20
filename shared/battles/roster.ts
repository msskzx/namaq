import { normalizeWord } from '../quran/normalize';

const KUNYA = /^(ابو|ابي|ام) /;
const NOT_A_NAME = new Set(['ابي', 'ابو', 'ابن', 'بن', 'عبد', 'ام']);

export const rosterKey = (ism: string) => normalizeWord(ism.trim()).replace(KUNYA, '').replace(/^ال/, '');

export type RosterPlace = { at: number; letter: string };
type Named = { slug: string; name: string; nasab?: readonly string[] };

const plain = (text: string) => ` ${normalizeWord(text).replace(/[^ء-ي\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;

function namings({ name, nasab = [] }: Named): string[] {
  const own = [plain(name).trim()];
  if (nasab.length < 2) return own;
  const [ism, father] = [plain(nasab[0]).trim(), plain(nasab[1]).trim()];
  const isms = [ism, ism.replace(/^ال/, '')];
  const fathers = [father, father.replace(KUNYA, ''), ...father.split(' ').filter(word => !NOT_A_NAME.has(word))];
  return [...own, ...isms.flatMap(each => fathers.map(one => `${each} بن ${one}`))];
}

// see docs/release-plan.md
export function bukhariPlaces(chapter: string, people: readonly Named[]): Record<string, RosterPlace> {
  const text = plain(chapter);
  const places: Record<string, RosterPlace> = {};
  for (const person of people) {
    const found = namings(person).map(naming => ({ naming, at: text.indexOf(` ${naming} `) })).filter(each => each.at >= 0).sort((a, b) => a.at - b.at)[0];
    if (found) places[person.slug] = { at: found.at, letter: rosterKey(found.naming)[0] };
  }
  return places;
}

// see docs/data-pipelines.md
export function bukhariNamed(chapter: string, people: readonly Named[], prefer: ReadonlySet<string> = new Set()): { named: Set<string>; entries: Map<string, string>; unmatched: string[] } {
  const entries = chapter.slice(chapter.indexOf(':') + 1).split(/[،.]/).flatMap(entry => entry.split(' وَهُوَ ')).map(entry => plain(entry).trim().replace(/^و(اخوه )?/, '')).filter(Boolean);
  const named = new Set<string>();
  const words = new Map<string, string>();
  const unmatched: string[] = [];
  for (const entry of entries) {
    const claimants = people.filter(person => namings(person).some(naming => naming.includes(' ') && `${entry} `.startsWith(`${naming} `)));
    const chosen = claimants.length > 1 ? claimants.filter(person => prefer.has(person.slug)) : claimants;
    if (chosen.length === 1) {
      named.add(chosen[0].slug);
      if (!words.has(chosen[0].slug)) words.set(chosen[0].slug, entry);
    } else unmatched.push(entry);
  }
  return { named, entries: words, unmatched };
}

const collator = new Intl.Collator('ar');

// see docs/release-plan.md
export function bukhariOrder<T extends { slug: string; name: string; bukhari?: RosterPlace }>(people: readonly T[], ismOf: (slug: string) => string | undefined, first: string): T[] {
  const key = (person: T) => rosterKey(ismOf(person.slug) ?? person.name);
  const letter = (person: T) => person.bukhari?.letter ?? key(person)[0] ?? '';
  return [...people].sort((a, b) => Number(b.slug === first) - Number(a.slug === first)
    || collator.compare(letter(a), letter(b))
    || Number(!a.bukhari) - Number(!b.bukhari)
    || (a.bukhari && b.bukhari ? a.bukhari.at - b.bukhari.at : 0)
    || collator.compare(key(a), key(b)) || collator.compare(a.name, b.name));
}
