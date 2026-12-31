import { type Outputs, writeBuild } from '../build/manifest';
import { pinnedJson } from '../inputs/pinned';
import type { BayquniyyaData } from '../../shared/hadith/bayquniyya';

// see docs/records/R0080-bayquniyya-edition.md
const VOWELS_PERMITTED = false;
const OUT = 'shared/data/hadith/bayquniyya.json';
const PAGES = [27, 28, 29, 30, 31, 32];
const VERSE = /^([٠-٩]+) - (.+) … (.+)$/;
const DIGITS = '٠١٢٣٤٥٦٧٨٩';
const number = (digits: string) => Number([...digits].map(d => DIGITS.indexOf(d)).join(''));
const bare = (word: string) => word.replace(/[ً-ْ]/g, '');

const WASLA: [verse: number, half: 0 | 1, word: string][] = [
  [2, 0, 'اقسام'], [3, 0, 'اتصل'], [5, 1, 'اشتهرت'], [12, 0, 'اثنين'], [18, 0, 'اثنان'], [23, 1, 'او'],
  [25, 0, 'اختلاف'], [26, 1, 'اتصلت'], [27, 1, 'فاعرفه'], [27, 1, 'وانتخه'], [29, 1, 'فاخش'], [31, 0, 'انفرد'],
];

function wasla(half: string, word: string, at: string): string {
  const words = half.split(' ');
  const hits = words.flatMap((each, i) => (bare(each) === word ? [i] : []));
  if (hits.length !== 1) throw new Error(`${at}: «${word}» found ${hits.length} times`);
  const alif = words[hits[0]].indexOf('ا');
  words[hits[0]] = `${words[hits[0]].slice(0, alif)}ٱ${words[hits[0]].slice(alif + 1)}`;
  return words.join(' ');
}

const letters = (half: string) => bare(half).replaceAll('ٱ', 'ا');

export function bayquniyyaOutputs(): Outputs {
  const book = pinnedJson<{ pages: { text: string; page?: number }[] }>('turath-573');
  const verses: BayquniyyaData['verses'] = [];
  for (const page of book.pages.filter(each => PAGES.includes(each.page ?? 0))) {
    for (const line of page.text.split('\n')) {
      const found = VERSE.exec(line.trim());
      if (found) verses.push({ n: number(found[1]), page: page.page!, halves: [found[2], found[3]] });
    }
  }
  verses.forEach((verse, i) => { if (verse.n !== i + 1) throw new Error(`verse ${i + 1} is numbered ${verse.n}`); });
  for (const [n, half, word] of WASLA) verses[n - 1].halves[half] = wasla(verses[n - 1].halves[half], word, `verse ${n}`);
  const data: BayquniyyaData = {
    title: 'منظومة البيقوني',
    author: 'عمر بن محمد بن فتوح البيقوني',
    edition: 'متون طالب العلم، المستوى الثالث، جمع وتحقيق عبد المحسن بن محمد القاسم، ط٥، ١٤٤١هـ',
    turath: 573,
    verses: VOWELS_PERMITTED ? verses : verses.map(verse => ({ ...verse, halves: [letters(verse.halves[0]), letters(verse.halves[1])] })),
  };
  return { [OUT]: `${JSON.stringify(data, null, 1)}\n` };
}

if (process.argv[1]?.endsWith('buildBayquniyya.ts')) writeBuild('hadith:bayquniyya', ['scripts/hadith/buildBayquniyya.ts'], bayquniyyaOutputs);
