import { booksNamed, type ShelfBook } from './bookSearch';
import { placesFound } from './mapPlaces';
import { once } from '@shared/once';
import { notesByDate, readAyahNotes } from '@shared/ayahNotes';
import { searchAll, SEARCH_ORDER, type SearchGroup, type SearchHit, type SearchSources } from '@shared/quran/searchAll';
import { ADHKAR_ITEMS, bundledSources, GROUP_MAX } from '@shared/quran/searchSources';
import { battleLine, searchBattles } from '@shared/battles/battle';
import { compilerOf } from '@shared/hadith';
import { fortyOpening } from '@shared/hadith/fortyText';
import type { Passage } from '@shared/bookText';
import { listedPairs } from './compare';
import { ayahFirst, typedAyah } from '@shared/quran/ayatList';
import { ayahKeysFound } from './ayahSearch';
import { hadithFound, type BabHit, type ReportHit } from './hadithSearch';
import { allStories, BATTLES } from '@shared/history';
import { storyChapterList } from './stories';
import { personLine, personName, searchPeople } from './tarajim';
import { hadithDirectory } from '@shared/hadith/directory';
import { ayahOf, surahNames } from './branches';
import { LAST_PROPHET, prophetLabel, prophetsNamed } from './prophets';
import { plainName } from '@shared/quran/balaghaTerms';
import { scenesFound } from './scenes';
import { termsMatching } from '@shared/hadith/bayquniyya';
import { qiraatWordsFound } from '@shared/quran/qiraatPlaces';
import { qiraatOf } from '@shared/quran/qiraatData';
import { OPENING_KINDS, openingCards, openingFound, type OpeningCard } from '@shared/quran/openingKinds';
import { buildOaths, oathHolds, oathPlace, type OathView } from '@shared/quran/oaths';
import { mukhtarSearch } from '@shared/lexicon/mukhtar';
import { num } from '@shared/quran/arabicNumber';
import { balaghaTermsFound } from '@shared/quran/balaghaBooks';

const siraItems = once(() => [...storyChapterList().map(chapter => ({ title: chapter.name, chapter: chapter.name })), ...allStories().map(story => ({ title: story.name, slug: story.slug }))]);

export { GROUP_MAX } from '@shared/quran/searchSources';

let bundled: SearchSources | undefined;


function appSources(notes: ReturnType<typeof readAyahNotes>): SearchSources {
  return { ...(bundled ??= bundledSources(listedPairs)), adhkar: ADHKAR_ITEMS, sira: siraItems(), notes: notesByDate(notes).map(key => ({ key, text: notes[key].text })) };
}

export type AppHit = Exclude<SearchHit, { kind: 'ayah' | 'event' }>
  | { kind: 'ayah'; key: string; typed: string }
  | { kind: 'person'; slug: string; name: string; line: string }
  | { kind: 'book'; book: ShelfBook }
  | { kind: 'place'; name: string; alias?: string; mapped: boolean }
  | { kind: 'battle'; slug: string; name: string; line: string }
  | ({ kind: 'hadith'; typed: string } & (ReportHit | BabHit))
  | { kind: 'hadith'; book: 'forty'; n: number; title: Passage; place: string }
  | { kind: 'balagha'; name: string; title: string }
  | { kind: 'mustalah'; name: string }
  | { kind: 'qiraat'; key: string; words: { text: string; hafs: boolean }[] }
  | { kind: 'opening'; id: string; title: string; label: string }
  | { kind: 'oath'; id: string; place: string; by: string }
  | { kind: 'scene'; id: string; name: string }
  | { kind: 'prophet'; slug?: string; name: string }
  | { kind: 'lexicon'; at: number };
export type AppKind = AppHit['kind'];
export type AppGroup = { kind: AppKind; hits: AppHit[] };

const AFTER: Partial<Record<AppKind, AppKind[]>> = {
  battle: ['place'],
  compare: ['book', 'opening', 'oath', 'qiraat', 'balagha', 'scene'],
  sira: ['hadith', 'mustalah'],
  adhkar: ['lexicon'],
};
export const APP_ORDER: AppKind[] = (['surah', 'person', 'battle', 'prophet', ...SEARCH_ORDER.filter(kind => kind !== 'surah' && kind !== 'event')] as AppKind[])
  .flatMap(kind => [kind, ...(AFTER[kind] ?? [])]);

const FIND = GROUP_MAX + 1;

async function hadithHits(query: string): Promise<Extract<AppHit, { kind: 'hadith' }>[]> {
  const { hadith, forty: entries, babs: headings } = await hadithFound(query, FIND);
  const reports = hadith.map(hit => ({ kind: 'hadith' as const, ...hit, typed: query }));
  const forty = entries.map(entry => ({ kind: 'hadith' as const, book: 'forty' as const, n: entry.n, title: fortyOpening(entry), place: `${hadithDirectory().forty.books[compilerOf(entry).book].title}، ${entry.heading}` }));
  const babs = headings.map(hit => ({ kind: 'hadith' as const, ...hit, typed: query }));
  const hits: Extract<AppHit, { kind: 'hadith' }>[] = [];
  for (let i = 0; i < FIND && hits.length < FIND; i++) {
    if (reports[i]) hits.push(reports[i]);
    if (forty[i]) hits.push(forty[i]);
    if (babs[i]) hits.push(babs[i]);
  }
  return hits.slice(0, FIND);
}

let openings: OpeningCard[] | undefined;
let oaths: OathView[] | undefined;
const ayahWords = (key: string) => ayahOf(key)?.words ?? [];

const MORE: { kind: AppKind; find: (query: string, ref: string | null) => AppHit[] | Promise<AppHit[]> }[] = [
  { kind: 'ayah', find: async (typed, ref) => {
    const keys = await ayahKeysFound(typed, FIND);
    const ayat = ref ? ayahFirst(ref, keys).slice(0, FIND) : keys;
    return ayat.map(key => ({ kind: 'ayah', key, typed }));
  } },
  { kind: 'book', find: typed => /\p{L}/u.test(typed) ? booksNamed(typed).map(book => ({ kind: 'book', book })) : [] },
  { kind: 'place', find: typed => placesFound(typed).slice(0, FIND).map(place => ({ kind: 'place', name: place.name, alias: place.alias, mapped: !!place.at })) },
  { kind: 'person', find: typed => searchPeople(typed).slice(0, FIND).map(person => ({ kind: 'person', slug: person.slug, name: personName(person), line: personLine(person) })) },
  { kind: 'battle', find: typed => searchBattles(BATTLES, typed).slice(0, FIND).map(battle => ({ kind: 'battle', slug: battle.slug, name: battle.name, line: battleLine(battle) })) },
  { kind: 'hadith', find: hadithHits },
  { kind: 'balagha', find: typed => balaghaTermsFound(typed).map(term => ({ kind: 'balagha', name: term.name, title: plainName(term.name)})) },
  { kind: 'mustalah', find: typed => termsMatching(typed).map(term => ({ kind: 'mustalah', name: term.name })) },
  { kind: 'qiraat', find: typed => qiraatWordsFound(typed).slice(0, FIND).map(place => ({ kind: 'qiraat', key: place.key,
    words: place.readings.map(({ word, reading }) => ({ text: qiraatOf(place.key)[word].readings[reading].text, hafs: reading === 0 })) })) },
  { kind: 'opening', find: typed => (openings ??= openingCards(ayahOf)).filter(card => openingFound(card, typed, surah => surahNames[surah]))
    .map(card => ({ kind: 'opening', id: card.id, title: card.title, label: OPENING_KINDS.find(each => each.id === card.kind)?.label ?? '' })) },
  { kind: 'oath', find: typed => (oaths ??= [...buildOaths('allah', ayahWords), ...buildOaths('others', ayahWords)]).filter(oath => oathHolds(oath, typed, num))
    .map(oath => ({ kind: 'oath', id: oath.id, place: oathPlace(oath, num), by: oath.who ?? (oath.kind === 'allah' ? 'أقسم الله' : '') })) },
  { kind: 'scene', find: typed => scenesFound(typed).map(scene => ({ kind: 'scene', id: scene.id, name: scene.name })) },
  { kind: 'prophet', find: typed => prophetsNamed(typed).map(prophet => ({ kind: 'prophet', name: prophetLabel(prophet), ...(prophet.slug === LAST_PROPHET ? {} : { slug: prophet.slug }) })) },
  { kind: 'lexicon', find: typed => mukhtarSearch(typed).slice(0, FIND).map(at => ({ kind: 'lexicon', at })) },
];

const ownKind = (group: SearchGroup): group is SearchGroup & AppGroup => group.kind !== 'ayah' && group.kind !== 'event';

export async function searchApp(query: string, keep: (kind: AppKind) => boolean = () => true, notes = readAyahNotes()): Promise<AppGroup[]> {
  const typed = query.trim();
  if (!typed) return [];
  const groups: AppGroup[] = searchAll(appSources(notes), typed).filter(ownKind).filter(group => keep(group.kind));
  const ref = keep('ayah') ? typedAyah(typed) : null;
  const more = await Promise.all(MORE.filter(each => keep(each.kind)).map(async each => ({ kind: each.kind, hits: await each.find(typed, ref) })));
  const rank = (kind: AppKind) => ref && kind === 'ayah' ? -1 : APP_ORDER.indexOf(kind);
  return [...groups, ...more.filter(group => group.hits.length)].sort((a, b) => rank(a.kind) - rank(b.kind));
}
