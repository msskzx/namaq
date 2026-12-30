import type { SahihSlug } from '@shared/sahih';
import { readJson, writeJson } from './storage';
import { bookDirectory } from './bookDirectory';
import { graphHadith } from './graph/hadith';
import { fortyCollection } from './hadith';
import { useLoaded } from './hooks/useLoaded';

export const sahihIndex = (slug: SahihSlug) => bookDirectory().indexes[slug];
export const SAHIH_SLUGS: SahihSlug[] = ['bukhari', 'muslim'];
export const isSahihSlug = (slug: string | undefined): slug is SahihSlug => slug === 'bukhari' || slug === 'muslim';

const reader = (slug: SahihSlug) => graphHadith(bookDirectory().db, slug);

export const useSahihSection = (slug: SahihSlug, kitab: number, bab: number) =>
  useLoaded(`${slug}:${kitab}:${bab}`, () => reader(slug).section(kitab, bab));

export function useLinkedHadith(slug: SahihSlug, n: number) {
  return useLoaded(Number.isInteger(n) ? `${slug}:${n}` : null, async () => (await reader(slug).report(n))?.hadith) ?? undefined;
}

export const useLinkedHadiths = (slug: SahihSlug, ns: readonly number[]) =>
  useLoaded(`${slug}:${ns.join()}`, async () => (await Promise.all(ns.map(n => reader(slug).report(n)))).flatMap(report => report?.hadith ?? []));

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
