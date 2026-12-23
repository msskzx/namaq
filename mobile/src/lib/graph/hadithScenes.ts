import type { FortyEntry } from '@shared/hadith';
import type { UmarReading } from '@shared/hadith/sceneReadings';
import { SCENE_HADITH_BY_ID, type BuiltHadith } from '@shared/quran/scenes/rahman';
import { sliceRahmanHadith } from '@shared/quran/scenes/rahmanSlice';
import { UMAR_TEXTS, type UmarTextKey } from '@shared/scenes/umar';
import { sliceUmarText } from '@shared/scenes/umarSlice';
import { reportNow, type ReportLookup } from './hadith';

export function graphHadithScenes(db: ReportLookup, entries: FortyEntry[]) {
  const pages = new Map<string, BuiltHadith>();
  const reports = (slug: 'bukhari' | 'muslim', n: number) => {
    const report = reportNow(db, slug, n);
    if (!report) throw Error('Missing scene report ' + slug + ' ' + n);
    return report.hadith.routes;
  };

  function rahman(id: string) {
    const page = pages.get(id);
    if (page) return page;
    const scene = SCENE_HADITH_BY_ID[id];
    const reading = sliceRahmanHadith(scene, reports(scene.book, scene.n));
    pages.set(id, reading);
    return reading;
  }

  function umar(key: UmarTextKey): UmarReading {
    const source = UMAR_TEXTS[key];
    const { book, n } = source;
    if (key === 'zuhri' || key === 'ashara') {
      const row = db.getFirstSync<{ record: string }>('SELECT record FROM scene_excerpt WHERE id = ?', key);
      if (!row) throw Error('Missing source for ' + key);
      const excerpt: UmarReading = JSON.parse(row.record);
      if (excerpt.book !== book || excerpt.n !== n) throw Error('Mismatched source for ' + key);
      return excerpt;
    }
    const text = book === 'bukhari' ? reports(book, n)[0].text
      : entries.flatMap(entry => entry.records).find(record => record.book === book && record.number === n)?.text;
    if (!text) throw Error('Missing source for ' + key);
    return { book, n, ...sliceUmarText(source, text) };
  }

  return { rahman, umar };
}
