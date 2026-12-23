import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const repo = new URL('../../', import.meta.url);

export const DRAWN_FROM = [
  'shared/quran/scenes/rahman.ts',
  'shared/quran/scenes/rahmanText.ts',
  'shared/quran/scenes/rahmanSlice.ts',
  'data/hadith/bukhari-numbers.json',
  'data/hadith/muslim-numbers.json',
  'data/hadith/sahih-text-decisions.json',
  'scripts/hadith/buildSahihayn.ts',
  'mobile/src/components/scenes/RahmanPage.tsx',
  'mobile/src/components/scenes/MercyGalaxy.tsx',
  'mobile/src/components/quran/text/AyahFlow.tsx',
  'mobile/src/components/quran/text/QuranLines.tsx',
  'mobile/src/ui/Preserved.tsx',
  'mobile/src/ui/Text.tsx',
  'mobile/src/lib/fonts.ts',
  'mobile/src/lib/mushaf.ts',
  'shared/quran/readerPage.ts',
  'shared/quran/words.ts',
  'shared/quran/tafsirSadiData.ts',
  'mobile/src/lib/graph/quran.ts',
  'mobile/src/lib/graph/quranStudy.ts',
  'mobile/src/lib/graph/tafsir.ts',
  'shared/quran/mutashabih/evidence.json',
  'shared/data/quran/surahs.json',
  'data/quran/quranic-corpus-morphology-0.4.txt',
  'scripts/quran/buildMushaf.ts',
  'scripts/quran/buildTafsirSadi.ts',
  'scripts/quran/sadiShamela.ts',
  'scripts/quran/madinaSpelling.json',
  'scripts/quran/madinaSpelling.ts',
  'src/lib/quran/lemmas.ts',
  'scripts/graph/assembly/phoneQuran.ts',
];

const sources = ['quran-qcf4-1.1.0', 'kfgqpc-hafs-data-v18', 'quranpedia-tafsir-book-3', 'turath-42', 'turath-1681', 'turath-1727'];

export function rahmanFingerprint() {
  const hash = createHash('sha256');
  const lock = JSON.parse(readFileSync(new URL('data/inputs.lock.json', repo), 'utf8'));
  for (const id of sources) hash.update(id).update('\0').update(lock[id].sha256).update('\0');
  for (const file of DRAWN_FROM) hash.update(file).update('\0').update(readFileSync(new URL(file, repo))).update('\0');
  return hash.digest('hex').slice(0, 16);
}
