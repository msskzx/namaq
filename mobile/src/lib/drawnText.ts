import type { BookScene } from '@shared/scenes/drawn';
import type { SahihText } from '@shared/scenes/drawn/surah';
import { routesText } from '@shared/scenes/drawn/words';
import type { TarjamaEntry } from '@shared/tarjamaText';
import { bookDirectory } from './bookDirectory';
import { reportNow } from './graph/hadith';

function entryText(person: string, [from, to]: [number, number]) {
  const row = bookDirectory().db.getFirstSync<{ siyar: string | null }>('SELECT siyar FROM app_biography WHERE person = ?', JSON.stringify(['PERSON', person]));
  if (!row?.siyar) throw Error(`Missing scene entry ${person}`);
  const { pages } = JSON.parse(row.siyar) as TarjamaEntry;
  return pages.filter(([page]) => page >= from && page <= to).map(([, text]) => text).join(' ').replace(/\s+/g, ' ');
}

export const sahihText: SahihText = (book, hadith) => {
  const report = reportNow(bookDirectory().db, book, hadith);
  if (!report) throw Error(`Missing scene report ${book} ${hadith}`);
  return routesText(report.hadith.routes);
};

export const drawnText = (scene: BookScene) => (scene.book === 'siyar' ? entryText(scene.person, scene.printed) : sahihText(scene.book, scene.hadith));
