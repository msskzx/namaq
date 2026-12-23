import { installQuran } from '@shared/quran/phoneQuran';
import type { GraphDb } from './graph/db';
import { quranReader } from './graph/quran';
import { quranStudyReader } from './graph/quranStudy';
import { allTafsir } from './graph/tafsir';

export async function loadQuran(db: GraphDb) {
  const reader = quranReader(db);
  const study = quranStudyReader(db);
  const verses = await reader.verses();
  const variants = new Map(verses.filter(v => v.variants.length).map(v => [v.address, v.variants]));
  installQuran({
    variants,
    readingSource: verses[0].readingSource.source,
    gharib: await study.gharib(),
    pages: await reader.pages(),
    branches: await study.branches(),
    groups: await study.groups(),
    verdicts: await study.verdicts(),
    words: await study.words(),
    keys: await study.wordKeys(),
    tafsir: await allTafsir(db),
  });
}
