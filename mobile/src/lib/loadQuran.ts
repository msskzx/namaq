import { installQuranStudy, installQuranText } from '@shared/quran/quranData';
import type { GraphDb } from './graph/db';
import { quranReader } from './graph/quran';
import { quranStudyReader } from './graph/quranStudy';
import { allTafsir } from './graph/tafsir';

export async function loadQuranText(db: GraphDb) {
  installQuranText({ pages: await quranReader(db).pages(), ayat: await quranStudyReader(db).branchAyat() });
}

export async function loadQuranStudy(db: GraphDb) {
  const study = quranStudyReader(db);
  const verses = await quranReader(db).verses();
  const variants = new Map(verses.filter(v => v.variants.length).map(v => [v.address, v.variants]));
  installQuranStudy({
    variants,
    readingSource: verses[0].readingSource.source,
    gharib: await study.gharib(),
    trees: await study.trees(),
    groups: await study.groups(),
    verdicts: await study.verdicts(),
    words: await study.words(),
    keys: await study.wordKeys(),
    tafsir: await allTafsir(db),
  });
}
