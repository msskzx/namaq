import { ayahGroups, ayahGroupSources, type AppPerson, type AyahGroup } from '@shared/tarajim';
import { placesLabel } from '@shared/quran/branches';
import { ayahRuns } from '@shared/quran/ayahRuns';
import { SURAH_NAMES } from '@shared/quran/surahNames';
import { citeSource, sourceEntries, type QuizSource } from '@shared/quiz/sources';
import { storyAyatOf } from './links';
import { hadithSource, referredAyat, type ReferredAyah } from './referredAyat';

type Told = ReturnType<typeof storyAyatOf>[number];
export type PersonAyahItem = AyahGroup & { told?: Told; referred?: ReferredAyah };

const ayahOrder = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surah * 1000 + ayah; };

export function personAyat(person: AppPerson) {
  const ayat = person.ayat.filter(fact => typeof fact.value === 'string');
  const told = storyAyatOf(person.slug, ayat.map(fact => fact.value as string));
  const listed = new Set([...ayat.map(fact => fact.value), ...told.flatMap(each => each.keys)]);
  const referred = referredAyat().filter(each => each.person === person.slug && !listed.has(each.key));
  const items: PersonAyahItem[] = [
    ...ayahGroups(ayat), ...told.map(each => ({ keys: each.keys, quotes: [], told: each })), ...referred.map(each => ({ keys: [each.key], quotes: [], referred: each })),
  ]
    .sort((a, b) => ayahOrder(a.keys[0]) - ayahOrder(b.keys[0]));
  const revealed = (item: PersonAyahItem) => item.told?.ayat.kind === 'REVEALED_ABOUT' || item.quotes.some(quote => quote.facts.some(fact => fact.kind === 'REVEALED_ABOUT'));
  const allRevealed = !referred.length && ayat.every(fact => fact.kind === 'REVEALED_ABOUT');
  const f = person.sex === 'FEMALE';
  const title = allRevealed ? (f ? 'آيات نزلت فيها' : 'آيات نزلت فيه') : (f ? 'آيات فيها' : 'آيات فيه');
  const revealedMark = (item: PersonAyahItem) => {
    if (item.referred) return f ? 'تشير إليها' : 'تشير إليه';
    return !allRevealed && revealed(item) ? (f ? 'نزلت فيها' : 'نزلت فيه') : undefined;
  };
  return { ayat, items, title, revealedMark };
}

export const itemSources = (item: PersonAyahItem): QuizSource[] =>
  [...ayahGroupSources(item, ayatName), ...(item.told?.ayat.refs.map(citeSource) ?? []), ...(item.referred ? [hadithSource(item.referred)] : [])];

export const runsOf = (keys: string[]) => ayahRuns(keys, key => key);

export const ayatName = (keys: string[]) => placesLabel(keys, SURAH_NAMES);

export const itemLine = (item: PersonAyahItem, lead: string) => [ayatName(item.keys), lead].join('، ');

export const cardLead = (item: PersonAyahItem, mark?: string) =>
  [item.told?.story.name ?? sourceEntries(itemSources(item))[0]?.line, mark].filter(Boolean).join('، ');

export const cardKey = (item: PersonAyahItem) => [item.told?.story.slug, ...item.keys].join(' ');
