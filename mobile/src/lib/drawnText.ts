import type { BookScene } from '@shared/scenes/drawn';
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

export function drawnText(scene: BookScene) {
  if (scene.book === 'siyar') return entryText(scene.person, scene.printed);
  const report = reportNow(bookDirectory().db, scene.book, scene.hadith);
  if (!report) throw Error(`Missing scene report ${scene.book} ${scene.hadith}`);
  return routesText(report.hadith.routes);
}
