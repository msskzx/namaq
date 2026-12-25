import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { download } from '../inputs/pinned';
import { alignWords } from '../text/wordDiff';
import { lubabPages, readLubabDecisions } from './lubab';

// see docs/data-pass/lubab-al-nuqul-edition.md

const ROOT = join(__dirname, '../..');
const CACHE = join(ROOT, '.cache/lubab-mahdi');
const OUT = join(ROOT, '.cache/lubab-differences.json');
const TYPED_PAGES = 920;
const ANCHOR = 3;
const AYAH_RUN = 4;
const CONTEXT = 5;

const folded = (text: string) => (text
  .replace(/<[^>]+>/g, '')
  .replace(/ﷺ/g, ' صلى الله عليه وسلم ')
  .replace(/﵇/g, ' عليه السلام ')
  .replace(/﵊/g, ' عليه الصلاة والسلام ')
  .replace(/\[[^\]]*\]/g, ' ')
  .replace(/[\u0610-\u061a\u064b-\u0670\u06d6-\u06ed\u0640]/g, '')
  .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '').replace(/ة/g, 'ه')
  .replace(/(^|[^\u0621-\u064a])يا\s+(?=[\u0621-\u064a])/g, '$1يا')
  .match(/[\u0621-\u064a]+/g) ?? []);

const SAME_WORD: Record<string, string> = {
  ابن: 'بن', وابن: 'وبن', اسحاق: 'اسحق', واسحاق: 'واسحق', الحارث: 'الحرث', والحارث: 'والحرث', حارث: 'حرث',
  سماوات: 'سموات', السماوات: 'السموات', والسماوات: 'والسموات', الرحمان: 'الرحمن', ثلاثه: 'ثلثه', اسماعيل: 'اسمعيل',
  ابراهيم: 'ابراهم', سفيان: 'سفين', معاويه: 'معويه', عثمان: 'عثمن', مروان: 'مرون', سليمان: 'سليمن',
};
const spelled = (word: string) => (SAME_WORD[word] ?? word).replace(/وو/g, 'و').replace(/يي/g, 'ي');
const letters = (words: string[]) => words.map(spelled).join('').replace(/اا/g, 'ا').replace(/وو/g, 'و');
const FORMULA = new Set(folded('ك الآية الآيات آية قوله تعالى إلى صلى الله عليه وسلم رضي عنه عنها عنهما السلام الصلاة والسلام عز وجل'));

const runs = (words: string[], length: number) => words.slice(length - 1).map((_, i) => words.slice(i, i + length).join(' '));

function typedCopy(): string {
  mkdirSync(CACHE, { recursive: true });
  let text = '';
  for (let n = 1; n <= TYPED_PAGES; n++) {
    const path = join(CACHE, `${n}.html`);
    if (!existsSync(path)) writeFileSync(path, download(`https://muhaddith.org/ar/b/asbsy/p/${n}`));
    const main = readFileSync(path, 'utf8').match(/<main[\s\S]*?<\/main>/)?.[0].replace(/<(script|style|nav|aside|button|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const page = main?.split('كلمة كاملة')[1]?.split('‹ الصفحة السابقة')[0].split(`صفحة ${n} من`)[0];
    if (!page) throw new Error(`${path} holds no page of the book`);
    text += ` ${page.replace(/ج\s*1\s*ص\s*\d+\s*-*/g, ' ')}`;
  }
  return text;
}

function anchors(ours: string[], theirs: string[]): [number, number][] {
  const once = (words: string[]) => {
    const places = new Map<string, number>();
    runs(words, ANCHOR).forEach((run, i) => places.set(run, places.has(run) ? -1 : i));
    return places;
  };
  const there = once(theirs);
  const shared = [...once(ours)].flatMap(([run, i]) => (i >= 0 && (there.get(run) ?? -1) >= 0 ? [[i, there.get(run)!] as [number, number]] : []));
  const tails: number[] = [], before: number[] = [];
  shared.forEach(([, j], n) => {
    let low = 0, high = tails.length;
    while (low < high) { const middle = (low + high) >> 1; if (shared[tails[middle]][1] < j) low = middle + 1; else high = middle; }
    before[n] = low ? tails[low - 1] : -1;
    tails[low] = n;
  });
  const chain: [number, number][] = [];
  for (let n = tails.at(-1) ?? -1; n >= 0; n = before[n]) chain.push(shared[n]);
  return chain.reverse();
}

interface Difference { page: number; after: string; ours: string; theirs: string }

export function lubabDifferences(theirText: string, mushaf: readonly { aya_text_emlaey: string }[]): Difference[] {
  const words = lubabPages().flatMap(({ page, text }) => folded(text).map(word => ({ page, word })));
  const ours = words.map(each => each.word);
  const theirs = folded(theirText);
  const ayahRuns = new Set(runs(mushaf.flatMap(ayah => folded(ayah.aya_text_emlaey)), AYAH_RUN));
  const inAyah = (stream: string[]) => {
    const marks = new Set<number>();
    runs(stream, AYAH_RUN).forEach((run, i) => { if (ayahRuns.has(run)) for (let k = 0; k < AYAH_RUN; k++) marks.add(i + k); });
    return marks;
  };
  const [ourAyat, theirAyat] = [inAyah(ours), inAyah(theirs)];
  theirs.forEach((word, j) => {
    if (word !== 'واياتها' || !['مكيه', 'مدنيه'].includes(theirs[j - 1])) return;
    for (let k = j - 1; k < theirs.length && theirs[k] !== 'قوله'; k++) theirAyat.add(k);
  });
  const [ourKeys, theirKeys] = [ours.map(spelled), theirs.map(spelled)];
  const found: Difference[] = [];
  const close = (ourRun: number[], theirRun: number[], at: number) => {
    if (letters(ourRun.map(i => ours[i])) === letters(theirRun.map(j => theirs[j]))) return;
    const [mine, his] = [ourRun.filter(i => !ourAyat.has(i)).map(i => ours[i]), theirRun.filter(j => !theirAyat.has(j)).map(j => theirs[j])];
    if ([...mine, ...his].every(word => FORMULA.has(word))) return;
    found.push({ page: words[Math.min(at, words.length - 1)].page, after: ours.slice(Math.max(0, at - CONTEXT), at).join(' '), ours: mine.join(' '), theirs: his.join(' ') });
  };
  let i0 = 0, j0 = 0;
  for (const [i1, j1] of [...anchors(ourKeys, theirKeys), [ours.length, theirs.length]]) {
    let ourRun: number[] = [], theirRun: number[] = [], at = i0;
    for (const [i, j] of alignWords(ourKeys.slice(i0, i1), theirKeys.slice(j0, j1))) {
      if (i !== null && j !== null) {
        if (ourRun.length || theirRun.length) close(ourRun, theirRun, at);
        [ourRun, theirRun, at] = [[], [], i0 + i + 1];
      } else if (i !== null) ourRun.push(i0 + i);
      else theirRun.push(j0 + (j as number));
    }
    if (ourRun.length || theirRun.length) close(ourRun, theirRun, at);
    [i0, j0] = [i1, j1];
  }
  return found;
}

const keyOf = ({ page, after, ours, theirs }: Difference) => [page, ...[after, ours, theirs].map(each => folded(each).join(' '))].join('|');

if (require.main === module) {
  const mushaf = JSON.parse(readFileSync(join(ROOT, 'data/quran/hafsData_v18.json'), 'utf8'));
  const differences = lubabDifferences(typedCopy(), mushaf);
  const decisions = readLubabDecisions();
  const kept = new Set(decisions.flatMap(each => (each.decision === 'kept' ? [keyOf(each)] : [])));
  const open = differences.filter(each => !kept.has(keyOf(each)));
  const met = new Set(differences.map(keyOf));
  const stale = [...kept].filter(key => !met.has(key));
  writeFileSync(OUT, `${JSON.stringify(open, null, 1)}\n`);
  console.log(`${decisions.length - kept.size} fixes; ${differences.length} differences left, ${open.length} with no decision (${OUT})`);
  if (stale.length) console.log(`kept decisions that match no difference any more:\n${stale.join('\n')}`);
}
