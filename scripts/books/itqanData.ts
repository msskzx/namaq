import { pinnedJson, readLock } from '../inputs/pinned';
import { itqanChapters, itqanPages } from '../quran/itqanBook';
import type { TurathPage } from '../quran/itqanBalagha';
import type { ItqanBookData } from '../../shared/readerBooks';

const BOOK = 11728;

export function itqanData(): ItqanBookData {
  const { pages } = pinnedJson<{ pages: TurathPage[] }>(`turath-${BOOK}`);
  return { source: { book: BOOK, sha: readLock()[`turath-${BOOK}`].sha256 }, ...itqanChapters(itqanPages(pages)) };
}
