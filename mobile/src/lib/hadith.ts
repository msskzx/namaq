import type { FortyBook } from '@shared/hadith';
import { bookDirectory } from './bookDirectory';
import { graphForty, graphRajabFeed } from './graph/hadithSelections';
import { useLoaded } from './hooks/useLoaded';

export const hadithUnits = () => bookDirectory().units;
export const hadithUnit = (id: string) => hadithUnits().find(unit => unit.id === id);
export const fortyCollection = () => bookDirectory().forty;
export const fortyEntry = (n: number) => fortyCollection().entries.find(entry => entry.n === n);

export function useRajabChapter(n: number) {
  return useLoaded(String(n), () => graphForty(bookDirectory().db).chapter(n));
}

export const rajabFeed = () => graphRajabFeed(bookDirectory().db);

export const shamelaPage = (book: FortyBook, id: number) => `https://shamela.ws/book/${fortyCollection().books[book].shamela}/${id}`;

export const JIBRIL = { muslim: 'muslim-jibril', bukhari: 'bukhari-jibril' } as const;
