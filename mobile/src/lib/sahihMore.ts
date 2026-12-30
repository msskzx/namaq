import type { SahihHadith, SahihSlug } from '@shared/sahih';
import { toldInHadith } from '@shared/quran/prophets/told';
import { drawnTelling, peoplePraisedIn, scenesOf, storiesOfHadith } from '@/lib/links';
import { fortyOf } from '@/lib/sahih';

export function hasDetails(book: SahihSlug, hadith: SahihHadith) {
  const all = [hadith.n, ...(hadith.also ?? [])];
  return !!drawnTelling(book, hadith) || storiesOfHadith(book, hadith.n).length > 0 || (book === 'bukhari' && toldInHadith(hadith.n).length > 0)
    || peoplePraisedIn(book, all).length > 0 || scenesOf(...all.map(n => ({ book, n }))).length > 0 || fortyOf(book, hadith.n).length > 0;
}
