import { useMemo } from 'react';
import { QURAN_VIRTUES, KAHF_HADITH } from '@shared/homeFeed';
import { SCENE_HADITH_BY_ID } from '@shared/quran/scenes/rahman';
import { allPeople } from '@shared/peopleDirectory';
import { storiesOfHadith } from './links';
import { searchSahih, type SahihSlug } from '@shared/sahih';
import { bookState, useBooks } from './books';
import { readJson, writeJson } from './storage';
import { bookDirectory } from './bookDirectory';
import { graphHadith } from './graph/hadith';
import { fortyCollection } from './hadith';
import { useLoaded } from './hooks/useLoaded';

export const sahihIndex = (slug: SahihSlug) => bookDirectory().indexes[slug];
export const SAHIH_SLUGS: SahihSlug[] = ['bukhari', 'muslim'];
export const isSahihSlug = (slug: string | undefined): slug is SahihSlug => slug === 'bukhari' || slug === 'muslim';

export function useSahihState(slug?: SahihSlug) {
  useBooks();
  return slug ? bookState(slug) : 'off';
}

const reader = (slug: SahihSlug) => graphHadith(bookDirectory().db, slug);

export function useSahihSection(slug: SahihSlug, kitab: number, bab: number) {
  const state = useSahihState(slug);
  const section = useLoaded(state === 'on' ? `${slug}:${kitab}:${bab}` : null, () => reader(slug).section(kitab, bab));
  return { state, section };
}

export function useSahihSearch(query: string) {
  useBooks();
  const visible = SAHIH_SLUGS.filter(slug => bookState(slug) === 'on');
  const missing = SAHIH_SLUGS.filter(slug => bookState(slug) !== 'on');
  const results = useLoaded(query && visible.length ? visible.join(',') + ':' + query : null, async () =>
    (await Promise.all(visible.map(slug => reader(slug).search(query)))).flat());
  const babs = useMemo(() => query ? searchSahih(SAHIH_SLUGS.map(slug => ({ index: sahihIndex(slug) })), query, Infinity).babs : [], [query]);
  return { found: query ? { babs, hadith: results ?? [] } : null, missing, reading: !!query && !!visible.length && !results };
}

export function citedHadith(slug: SahihSlug, numbers: readonly number[]) {
  const matches = ({ book, n }: { book: string; n: number }) => book === slug && numbers.includes(n);
  return numbers.some(n => storiesOfHadith(slug, n).length > 0)
    || bookDirectory().citations.some(matches)
    || [KAHF_HADITH, ...QURAN_VIRTUES, ...Object.values(SCENE_HADITH_BY_ID)].some(matches)
    || allPeople().some(person => person.virtues.some(fact => fact.sahih?.some(matches)) || person.ayat.some(fact => fact.sahih?.some(matches)));
}

export function useLinkedHadith(slug: SahihSlug | undefined, n: number, wanted: boolean) {
  const key = slug && wanted && Number.isInteger(n) ? `${slug}:${n}` : null;
  const found = useLoaded(key, async () => (await reader(slug!).report(n))?.hadith);
  return { hadith: found ?? undefined, reading: !!key && found === null };
}

const LAST = 'sahih-last';
const isLast = (value: unknown): value is Partial<Record<SahihSlug, number>> => !!value && typeof value === 'object';
export const lastOpened = (slug: SahihSlug) => readJson(LAST, isLast)?.[slug];
export type LastRead = { slug: SahihSlug; n: number };
const READ = 'sahih-last-read';
const isRead = (value: unknown): value is LastRead => !!value && typeof value === 'object' && isSahihSlug((value as LastRead).slug) && typeof (value as LastRead).n === 'number';
export const lastRead = () => readJson(READ, isRead);
export const rememberOpened = (slug: SahihSlug, n: number) => {
  writeJson(LAST, { ...readJson(LAST, isLast), [slug]: n });
  writeJson(READ, { slug, n });
};

export const fortyOf = (slug: SahihSlug, n: number) => fortyCollection().entries.filter(entry => entry.records.some(record => record.book === slug && record.number === n));
