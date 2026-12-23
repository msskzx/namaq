import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { withoutQuestion } from './questionLetter';
import { pageAyat } from './branches';
import { printedPages } from './quranData';

const CORPUS = join(__dirname, '../../data/quran/quranic-corpus-morphology-0.4.txt');
const ASKING = /^\((\d+:\d+):(\d+):\d+\)\t.*A:(INTG|EQ)\+/;
const DROPPED_ITS_OWN_ALIF = ['أَتَّخَذۡتُمۡ', 'أَتَّخَذۡنَٰهُمۡ', 'أَطَّلَعَ', 'أَفۡتَرَىٰ', 'أَصۡطَفَى', 'أَسۡتَكۡبَرۡتَ', 'أَسۡتَغۡفَرۡتَ', 'ءَا۬عۡجَمِيّٞ', 'ءَآلذَّكَرَيۡنِ', 'ءَآلۡـَٰٔنَ', 'ءَآللَّهُ'].map(word => word.normalize('NFC'));
const ALSO_A_CALL = 'أَلَا';

it('takes the أ of a question off every word where the Quranic corpus marks one, and off no other', () => {
  const marked = new Set(readFileSync(CORPUS, 'utf8').split('\n').flatMap(line => { const at = line.match(ASKING); return at ? [`${at[1]}:${at[2]}`] : []; }));
  const wrong = pageAyat(printedPages()).flatMap(({ key, words }) => words.flatMap(word => word.normalize('NFC').split(/\s+/)).filter(word => /[ء-ي]/.test(word))
    .filter((word, at) => (withoutQuestion(word) !== null) !== marked.has(`${key}:${at + 1}`)));
  expect(new Set(wrong)).toEqual(new Set([...DROPPED_ITS_OWN_ALIF, ALSO_A_CALL]));
});
