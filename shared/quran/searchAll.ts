import { holdsWord, normalizeWord, plainName, searchTerm } from './normalize';
import { nameSearch } from '../search/names';
import { searchSurahs, type SearchableSurah } from './surahSearch';
import { searchable } from './searchText';
import { surahName } from './surahNames';
import type { AdhkarOccasion } from '../adhkar';

// see docs/plans/search-everything.md
export type SearchHit =
  | { kind: 'surah'; number: number; name: string }
  | { kind: 'ayah'; key: string; words: string[]; from: number; to: number }
  | { kind: 'word'; id: number; name: string; count: number }
  | { kind: 'tree'; id: string; text: string }
  | { kind: 'compare'; a: number; b: number; title: string }
  | { kind: 'event'; slug: string; event: number; title: string; prophet: string }
  | { kind: 'sira'; title: string; chapter?: string; slug?: string }
  | { kind: 'tuhfa'; chapter: number; verse: number; first: string; second: string }
  | { kind: 'note'; key: string; text: string }
  | { kind: 'adhkar'; id: string; occasion: AdhkarOccasion; text: string };

export type SearchKind = SearchHit['kind'];
export const SEARCH_ORDER: SearchKind[] = ['surah', 'ayah', 'word', 'tree', 'compare', 'event', 'sira', 'tuhfa', 'adhkar', 'note'];
export type SearchGroup = { kind: SearchKind; hits: SearchHit[] };

export type CompareItem = { a: number; b: number; title: string };
export type EventItem = { slug: string; event: number; title: string; prophet: string };
export type SiraItem = { title: string; chapter?: string; slug?: string };
export type TuhfaItem = { chapter: number; verse: number; first: string; second: string };
export type AdhkarItem = { id: string; occasion: AdhkarOccasion; text: string };

export type SearchSources = {
  surahs: SearchableSurah[];
  ayat?: (query: string) => Extract<SearchHit, { kind: 'ayah' }>[];
  words?: (query: string) => Extract<SearchHit, { kind: 'word' }>[];
  trees?: (query: string) => Extract<SearchHit, { kind: 'tree' }>[];
  compare?: CompareItem[];
  events?: EventItem[];
  sira?: SiraItem[];
  tuhfa?: TuhfaItem[];
  notes?: { key: string; text: string }[];
  adhkar?: AdhkarItem[];
};

const loose = (text: string) => normalizeWord(plainName(text)).replace(/[«»،؛؟.,:;!?()\-]/g, ' ');
const terms = (query: string) => query.split(/\s+/).flatMap(typed => loose(typed).split(/\s+/).filter(Boolean).map(term => searchTerm(typed, term)));

export function holdsTerms(text: string, query: string) {
  const wanted = terms(query);
  if (!wanted.length) return false;
  const hay = loose(text);
  return wanted.every(term => holdsWord(hay, term));
}

const comparesNamed = nameSearch<CompareItem>(({ title }) => [title]);
export const eventsNamed = nameSearch<EventItem>(({ title, prophet }) => [title, prophet]);
const siraNamed = nameSearch<SiraItem>(({ title }) => [title]);
const versesHolding = nameSearch<TuhfaItem>(({ first, second }) => [[first, second]]);
const textsHolding = nameSearch<{ text: string }>(({ text }) => [text]);

export function searchAll(sources: SearchSources, query: string): SearchGroup[] {
  const typed = query.trim();
  if (!typed) return [];
  const text = searchable(typed);
  const groups: Record<SearchKind, SearchHit[]> = {
    surah: searchSurahs(sources.surahs, typed).map(surah => ({ kind: 'surah', number: surah.number, name: surahName(surah.number) })),
    ayah: text && sources.ayat ? sources.ayat(typed) : [],
    word: text && sources.words ? sources.words(typed) : [],
    tree: text && sources.trees ? sources.trees(typed) : [],
    compare: comparesNamed(sources.compare ?? [], typed).map(item => ({ kind: 'compare', ...item })),
    event: eventsNamed(sources.events ?? [], typed).map(item => ({ kind: 'event', ...item })),
    sira: siraNamed(sources.sira ?? [], typed).map(item => ({ kind: 'sira', ...item })),
    tuhfa: versesHolding(sources.tuhfa ?? [], typed).map(item => ({ kind: 'tuhfa', ...item })),
    adhkar: textsHolding(sources.adhkar ?? [], typed).map(item => ({ kind: 'adhkar', ...item })),
    note: textsHolding(sources.notes ?? [], typed).map(item => ({ kind: 'note', ...item })),
  };
  return SEARCH_ORDER.filter(kind => groups[kind].length).map(kind => ({ kind, hits: groups[kind] }));
}
