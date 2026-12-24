import { once } from '@shared/once';
import { notesByDate, readAyahNotes } from '@shared/ayahNotes';
import { searchAll, SEARCH_ORDER, type SearchGroup, type SearchHit, type SearchSources } from '@shared/quran/searchAll';
import { ADHKAR_ITEMS, bundledSources, GROUP_MAX } from '@shared/quran/searchSources';
import { battleLine, searchBattles } from '@shared/battles/battle';
import type { SahihSlug } from '@shared/sahih';
import { compilerOf } from '@shared/hadith';
import { fortyOpening } from '@shared/hadith/fortyText';
import { babWords } from '@shared/hadith/reportText';
import type { Passage } from '@shared/bookText';
import { listedPairs } from './compare';
import { ayahKeysFound } from './ayahSearch';
import { babsFound, fortyFound, isTypedNumber } from './hadithSearch';
import { allStories, BATTLES } from '@shared/history';
import { storyChapterList } from './stories';
import { hadithRoutes } from './drawnHadith';
import { personLine, personName, searchPeople } from './tarajim';
import { hadithDirectory } from '@shared/hadith/directory';
import { ayahOf, surahNames } from './branches';
import { PROPHET_EVENTS } from './later';
import { plainName } from '@shared/quran/balaghaTerms';
import { termsMatching } from '@shared/hadith/bayquniyya';
import { qiraatWordsFound } from '@shared/quran/qiraatPlaces';
import { qiraatOf } from '@shared/quran/qiraatData';
import { OPENING_KINDS, openingCards, openingFound, type OpeningCard } from '@shared/quran/openingKinds';
import { buildOaths, oathPlace, oathSearchText, type OathView } from '@shared/quran/oaths';
import { DARK_SEA_KEY, darkSeaTitle } from '@shared/quran/scenes/darkSea';
import { CALIPHS } from '@shared/scenes/caliphs';
import { UMAR_KEY, UMAR_NAME } from '@shared/scenes/umar';
import { DRAWN_SCENES, drawnName, ofHadith, pageKeys } from '@shared/scenes/drawn';
import { hadithWords } from '@shared/scenes/drawn/hadith';
import { RAHMAN_KEY, RAHMAN_NAME } from '@shared/quran/scenes/rahman';
import { mukhtarSearch } from '@shared/lexicon/mukhtar';
import { num } from '@shared/quran/arabicNumber';
import { holdsTerms } from '@shared/quran/searchAll';
import { nameSearch } from '@shared/search/names';
import { plainSpelling } from '@shared/quran/searchText';
import { balaghaTermsFound } from '@shared/quran/balaghaBooks';

const siraItems = once(() => [...storyChapterList().map(chapter => ({ title: chapter.name, chapter: chapter.name })), ...allStories().map(story => ({ title: story.name, slug: story.slug }))]);

export { GROUP_MAX } from '@shared/quran/searchSources';

let bundled: SearchSources | undefined;


function appSources(notes: ReturnType<typeof readAyahNotes>): SearchSources {
  return { ...(bundled ??= bundledSources(listedPairs)), adhkar: ADHKAR_ITEMS, sira: siraItems(), notes: notesByDate(notes).map(key => ({ key, text: notes[key].text })) };
}

export type AppHit = Exclude<SearchHit, { kind: 'ayah' }>
  | { kind: 'ayah'; key: string; typed: string }
  | { kind: 'person'; slug: string; name: string; line: string }
  | { kind: 'battle'; slug: string; name: string; line: string }
  | { kind: 'hadith'; book: SahihSlug | 'forty'; n: number; kitab?: number; bab?: number; title?: Passage; place: string }
  | { kind: 'balagha'; name: string; title: string }
  | { kind: 'mustalah'; name: string }
  | { kind: 'qiraat'; key: string; words: { text: string; hafs: boolean }[] }
  | { kind: 'opening'; id: string; title: string; label: string }
  | { kind: 'oath'; id: string; place: string; by: string }
  | { kind: 'scene'; id: string; name: string }
  | { kind: 'lexicon'; at: number };
export type AppKind = AppHit['kind'];
export type AppGroup = { kind: AppKind; hits: AppHit[] };

const AFTER: Partial<Record<AppKind, AppKind[]>> = {
  compare: ['opening', 'oath', 'qiraat', 'balagha', 'scene'],
  sira: ['hadith', 'mustalah'],
  adhkar: ['lexicon'],
};
export const APP_ORDER: AppKind[] = (['surah', 'person', 'battle', ...SEARCH_ORDER.filter(kind => kind !== 'surah')] as AppKind[])
  .flatMap(kind => [kind, ...(AFTER[kind] ?? [])]);

const FIND = GROUP_MAX + 1;

async function hadithHits(query: string): Promise<Extract<AppHit, { kind: 'hadith' }>[]> {
  if (isTypedNumber(query)) return [];
  const [entries, headings] = await Promise.all([fortyFound(query), babsFound(query, FIND)]);
  const forty = entries.map(entry => ({ kind: 'hadith' as const, book: 'forty' as const, n: entry.n, title: fortyOpening(entry), place: `${hadithDirectory().forty.books[compilerOf(entry).book].title}، ${entry.heading}` }));
  const babs = headings.map(hit => {
    const book = hadithDirectory().indexes[hit.book];
    const kitab = book.kitabs.find(each => each.n === hit.kitab);
    const title = kitab?.babs[hit.bab]?.title;
    return { kind: 'hadith' as const, book: hit.book, n: hit.n, kitab: hit.kitab, bab: hit.bab, ...(title ? { title: babWords(hit.book, hit.kitab, title) } : {}), place: `${book.title}، ${kitab?.title ?? ''}` };
  });
  return [...forty, ...babs];
}

let openings: OpeningCard[] | undefined;
let oaths: OathView[] | undefined;
const ayahWords = (key: string) => ayahOf(key)?.words ?? [];

let scenes: { id: string; name: string; text: string }[] | undefined;
const sceneList = () => (scenes ??= [
  { id: DARK_SEA_KEY, name: darkSeaTitle(surahNames[Number(DARK_SEA_KEY.split(':')[0])]), text: ayahWords(DARK_SEA_KEY).map(plainSpelling).join(' ') },
  { id: RAHMAN_KEY, name: RAHMAN_NAME, text: RAHMAN_NAME },
  { id: UMAR_KEY, name: UMAR_NAME, text: UMAR_NAME },
  ...CALIPHS.map(({ key, name, about }) => ({ id: key, name, text: `${name} ${about}` })),
  ...DRAWN_SCENES.map(scene => ({ id: scene.id, name: drawnName(scene),
    text: ofHadith(scene) ? plainSpelling(`${scene.title} ${hadithWords(scene, hadithRoutes).text}`) : [...new Set(scene.pages.flatMap(page => pageKeys(scene, page)))].flatMap(ayahWords).map(plainSpelling).join(' ') })),
]);

const scenesNamed = nameSearch<{ name: string; text: string }>(({ name, text }) => [`مشهد ${name}`, 'مشاهد', text]);

const MORE: { kind: AppKind; find: (query: string) => AppHit[] | Promise<AppHit[]> }[] = [
  { kind: 'ayah', find: async typed => (await ayahKeysFound(typed, FIND)).map(key => ({ kind: 'ayah', key, typed })) },
  { kind: 'person', find: typed => searchPeople(typed).slice(0, FIND).map(person => ({ kind: 'person', slug: person.slug, name: personName(person), line: personLine(person) })) },
  { kind: 'battle', find: typed => searchBattles(BATTLES, typed).slice(0, FIND).map(battle => ({ kind: 'battle', slug: battle.slug, name: battle.name, line: battleLine(battle) })) },
  { kind: 'hadith', find: hadithHits },
  { kind: 'balagha', find: typed => balaghaTermsFound(typed).map(term => ({ kind: 'balagha', name: term.name, title: plainName(term.name)})) },
  { kind: 'mustalah', find: typed => termsMatching(typed).map(term => ({ kind: 'mustalah', name: term.name })) },
  { kind: 'qiraat', find: typed => qiraatWordsFound(typed).slice(0, FIND).map(place => ({ kind: 'qiraat', key: place.key,
    words: place.readings.map(({ word, reading }) => ({ text: qiraatOf(place.key)[word].readings[reading].text, hafs: reading === 0 })) })) },
  { kind: 'opening', find: typed => (openings ??= openingCards(ayahOf)).filter(card => openingFound(card, typed, surah => surahNames[surah]))
    .map(card => ({ kind: 'opening', id: card.id, title: card.title, label: OPENING_KINDS.find(each => each.id === card.kind)?.label ?? '' })) },
  { kind: 'oath', find: typed => (oaths ??= [...buildOaths('allah', ayahWords), ...buildOaths('others', ayahWords)]).filter(oath => holdsTerms(oathSearchText(oath, num), typed))
    .map(oath => ({ kind: 'oath', id: oath.id, place: oathPlace(oath, num), by: oath.who ?? (oath.kind === 'allah' ? 'أقسم الله' : '') })) },
  { kind: 'scene', find: typed => scenesNamed(sceneList(), typed).map(scene => ({ kind: 'scene', id: scene.id, name: scene.name })) },
  { kind: 'lexicon', find: typed => mukhtarSearch(typed).slice(0, FIND).map(at => ({ kind: 'lexicon', at })) },
];

const withoutAyat = (group: SearchGroup): group is SearchGroup & AppGroup => group.kind !== 'ayah';

export async function searchApp(query: string, keep: (kind: AppKind) => boolean = () => true, notes = readAyahNotes()): Promise<AppGroup[]> {
  const typed = query.trim();
  if (!typed) return [];
  const groups: AppGroup[] = searchAll(appSources(notes), typed).filter(withoutAyat).filter(group => keep(group.kind) && (group.kind !== 'event' || PROPHET_EVENTS));
  const more = await Promise.all(MORE.filter(each => keep(each.kind)).map(async each => ({ kind: each.kind, hits: await each.find(typed) })));
  return [...groups, ...more.filter(group => group.hits.length)].sort((a, b) => APP_ORDER.indexOf(a.kind) - APP_ORDER.indexOf(b.kind));
}
