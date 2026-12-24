import type { FortyEntry } from '@shared/hadith';
import type { CaliphReading, UmarReading } from '@shared/hadith/sceneReadings';
import { SCENE_HADITH_BY_ID, type BuiltHadith } from '@shared/quran/scenes/rahman';
import { sliceRahmanHadith } from '@shared/quran/scenes/rahmanSlice';
import { CALIPH_TEXTS, type CaliphTextKey } from '@shared/scenes/caliphs';
import { UMAR_TEXTS, type UmarTextKey } from '@shared/scenes/umar';
import { sliceSceneText } from '@shared/scenes/sceneSlice';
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

  function excerpt<T extends { book: string; n: number }>(id: string, source: { book: string; n: number }): T {
    const row = db.getFirstSync<{ record: string }>('SELECT record FROM scene_excerpt WHERE id = ?', id);
    if (!row) throw Error('Missing source for ' + id);
    const record: T = JSON.parse(row.record);
    if (record.book !== source.book || record.n !== source.n) throw Error('Mismatched source for ' + id);
    return record;
  }

  function caliph(key: CaliphTextKey): CaliphReading {
    const source = CALIPH_TEXTS[key];
    if (source.book === 'siyar') return excerpt<CaliphReading>(key, source);
    return { book: source.book, n: source.n, ...sliceSceneText(source, reports(source.book, source.n)[0].text) };
  }

  function umar(key: UmarTextKey): UmarReading {
    const source = UMAR_TEXTS[key];
    const { book, n } = source;
    if (key === 'zuhri' || key === 'ashara') {
      return excerpt<UmarReading>(key, source);
    }
    const text = book === 'bukhari' ? reports(book, n)[0].text
      : entries.flatMap(entry => entry.records).find(record => record.book === book && record.number === n)?.text;
    if (!text) throw Error('Missing source for ' + key);
    return { book, n, ...sliceSceneText(source, text) };
  }

  return { rahman, umar, caliph, whole: reports };
}
