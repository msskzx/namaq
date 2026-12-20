import { useMemo } from 'react';
import bukhari from '@shared/data/hadith/bukhari.json';
import muslim from '@shared/data/hadith/muslim.json';
import linkedFile from '@shared/data/hadith/sahihLinked.json';
import { holdsNumber, type SahihHadith, type SahihIndex, type SahihSlug, type SahihText } from '@shared/sahih';
import { lazyData } from './appData';
import { reportError } from '@shared/errors';
import { bookInMemory, bookState, readBook, useBooks, type BookState } from './books';
import { readJson, writeJson } from './storage';
import { FORTY } from './hadith';
import { useLoaded } from './hooks/useLoaded';

export const SAHIH: Record<SahihSlug, SahihIndex> = { bukhari: bukhari as SahihIndex, muslim: muslim as SahihIndex };
export const SAHIH_SLUGS: SahihSlug[] = ['bukhari', 'muslim'];
export const isSahihSlug = (slug: string | undefined): slug is SahihSlug => slug === 'bukhari' || slug === 'muslim';

export type SahihState = BookState | 'stale';

export function useSahihText(slug: SahihSlug | undefined, wanted = true): { state: SahihState; text: SahihText | null } {
  useBooks();
  const state = slug ? bookState(slug) : 'off';
  const text = useLoaded(slug && state === 'on' && wanted ? slug : null, asked => readBook<SahihText>(asked as SahihSlug));
  const stale = !!slug && !!text && text.stamp !== SAHIH[slug].text;
  return { state: stale ? 'stale' : state, text: stale ? null : text };
}

export function sahihInMemory(slug: SahihSlug): SahihText | undefined {
  const text = bookInMemory<SahihText>(slug);
  return text?.stamp === SAHIH[slug].text ? text : undefined;
}

export function useSahihTexts(wanted: boolean): { texts: Partial<Record<SahihSlug, SahihText>>; states: Record<SahihSlug, SahihState>; reading: boolean } {
  const b = useSahihText('bukhari', wanted);
  const m = useSahihText('muslim', wanted);
  const texts = useMemo(() => ({ ...(b.text && { bukhari: b.text }), ...(m.text && { muslim: m.text }) }), [b.text, m.text]);
  return { texts, states: { bukhari: b.state, muslim: m.state }, reading: wanted && ((b.state === 'on' && !b.text) || (m.state === 'on' && !m.text)) };
}

type Linked = Record<SahihSlug, { hadith: SahihHadith[] }>;

let linkedRead: Linked | undefined;

const readLinked = () => lazyData<Linked>(linkedFile).then(linked => (linkedRead = linked));

const findLinked = (linked: Linked, slug: SahihSlug, n: number) => linked[slug].hadith.find(hadith => holdsNumber(hadith, n));

export const linkedHadith = async (slug: SahihSlug, n: number) => findLinked(await readLinked(), slug, n);

export function useLinkedHadith(slug: SahihSlug | undefined, n: number, wanted: boolean): { hadith: SahihHadith | undefined; reading: boolean } {
  const ready = slug && wanted && linkedRead ? { hadith: findLinked(linkedRead, slug, n) } : null;
  const found = useLoaded(slug && wanted && !ready ? `${slug}:${n}` : null, () => linkedHadith(slug!, n).then(hadith => ({ hadith }), (error: unknown) => {
    reportError('sahih: read linked hadith', error);
    return { hadith: undefined };
  }));
  const got = ready ?? found;
  return { hadith: got?.hadith, reading: wanted && !!slug && !got };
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

export const fortyOf = (slug: SahihSlug, n: number) => FORTY.entries.filter(entry => entry.records.some(record => record.book === slug && record.number === n));
