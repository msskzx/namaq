import { mushafPages } from './buildMushaf';
import { pageAyat } from '../../shared/quran/branches';
import { withRoots } from '../../shared/quran/branches';
import { corpusWordsAt } from '../../shared/quran/quranText/ayahWords';
import { type Outputs, writeBuild } from '../build/manifest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pinnedJson, readLock } from '../inputs/pinned';
import { skeleton } from './irabUkbari';
import { firstWords, gharibEntry, headingsFor, letters, meaningOf, meaningPicks, placeEntry, printedGharib, quotesOf, readGharib, readMufradat, type MushafWord, type TurathPage } from './gharib';
import { gharibBook, mufradatBook } from './meaningBooks';
import type { MeaningBooks } from '../../shared/quran/meaningBooks';
import type { GharibData, GharibPlace, MufradatData } from '../../shared/quran/gharib';

// see docs/plans/alfaz-al-quran.md
const BOOKS = {
  gharib: { id: 3259, sha: readLock()['turath-3259'].sha256 },
  mufradat: { id: 23636, sha: readLock()['turath-23636'].sha256 },
};
const GHARIB_FIRST = 36;

function load({ id }: { id: number }) {
  return pinnedJson<{ pages: TurathPage[] }>(`turath-${id}`).pages.map((page, i) => ({ ...page, id: i + 1 }));
}

export function buildMeanings(mushaf: MushafWord[], ayat: {key:string;roots?: (string|null)[]}[]){
  const first = firstWords(mushaf);

  const raw = readGharib(printedGharib(load(BOOKS.gharib)).filter(page => page.id >= GHARIB_FIRST));
  const gharib: GharibData = { source: { book: BOOKS.gharib.id, sha: BOOKS.gharib.sha }, entries: [], questions: [], meanings: {} };
  let after = 0;
  let unplaced = 0;
  for (const entry of raw) {
    if (entry.numbered) after = entry.from;
    const places = placeEntry(entry, mushaf, first, after);
    if (!places.length) { unplaced++; continue; }
    after = Math.max(after, ...places.map(place => place[0]));
    gharib.entries.push(gharibEntry(entry, places));
  }
  const surahs = new Set(raw.map(entry => entry.surah));
  const found = new Set(gharib.entries.filter(entry => entry[4].some(place => place[1] >= 0)).map(entry => entry[0]));
  if (surahs.size !== 112 || Math.max(...surahs) !== 114) throw new Error(`gharib: ${surahs.size} surahs, the last ${Math.max(...surahs)}`);
  const strange = [...surahs].filter(surah => !found.has(surah));
  if (strange.length) throw new Error(`gharib: no quote of the surahs ${strange.join(', ')} is in the mushaf there`);

  const review = JSON.parse(readFileSync(join(__dirname, 'meaningReview.json'), 'utf8')) as { notMeaning: string[]; apart: [string, string][]; beside: Record<string, string[]>; ambiguous: Record<string, string> };
  const keyOf = (at: number) => `${gharib.entries[at][2]}:${quotesOf(gharib.entries[at][3])[0] ?? ''}`;
  const notMeaning = new Set(review.notMeaning);
  const keys = new Set(gharib.entries.map((_, at) => keyOf(at)));
  for (const key of [...notMeaning, ...Object.keys(review.ambiguous), ...Object.entries(review.beside).flat(2)]) if (!keys.has(key)) throw new Error(`meaningReview.json: no entry ${key}`);
  const byPlace = new Map(mushaf.map(word => [`${word.surah}:${word.ayah}:${word.at}`, word.skeleton]));
  const firstPlaced = (surah: number, text: string, [ayah, from, to]: GharibPlace) => {
    if (from < 0) return false;
    const words = Array.from({ length: to - from + 1 }, (_, i) => byPlace.get(`${surah}:${ayah}:${from + i}`) ?? '');
    const spans = words.flatMap((word, i) => [word, word + (words[i + 1] ?? '')]);
    const tokens = (quotesOf(text)[0] ?? '').replace(/[^ء-ۭ\s]/g, ' ').split(/\s+/).filter(Boolean)
      .map(token => skeleton(letters(token).replace(/^(?:وال|فال|بال|ال|و|ف)(?=...)/, '')));
    return tokens.some(Boolean) && tokens.every(token => !token || (token.length < 2 ? words.some(word => word.endsWith(token)) : spans.some(span => span.includes(token))));
  };

  const treeAyat = new Map(ayat.map(ayah => [ayah.key, ayah]));
  const rootsOf = (surah: number, [ayah, from, to]: GharibPlace) => {
    const tree = treeAyat.get(`${surah}:${ayah}`);
    return from < 0 || !tree ? [] : [...new Set(Array.from({ length: to - from + 1 }, (_, i) => tree.roots?.[from + i]).filter((root): root is string => !!root))];
  };
  const candidates = gharib.entries.map(([surah, , , text, places], at) => ({ surah, roots: places.length ? rootsOf(surah, places[0]) : [], text: notMeaning.has(keyOf(at)) || !places.length || !firstPlaced(surah, text, places[0]) ? '' : text, places, quote: quotesOf(text)[0] ?? '' }));
  const asked = new Set<string>();
  const entriesOf = (wanted: string[]) => gharib.entries.flatMap((_, at) => (wanted.includes(keyOf(at)) ? [at] : []));
  const beside = new Map(Object.entries(review.beside).flatMap(([key, others]) => entriesOf([key]).map(at => [at, entriesOf(others)] as const)));
  gharib.questions = meaningPicks(candidates, review.apart.map(pair => pair.map(letters) as [string, string]), beside)
    .filter(pick => {
      const same = `${skeleton(candidates[pick.asked].quote)}=${meaningOf(candidates[pick.asked])}`;
      if (asked.has(same)) return false;
      asked.add(same);
      return !review.ambiguous[keyOf(pick.asked)];
    })
    .map(pick => [pick.asked, ...pick.others]);
  gharib.meanings = Object.fromEntries([...new Set(gharib.questions.flat())].sort((a, b) => a - b).map(at => [at, meaningOf(candidates[at])!]));

  return {gharib,raw,unplaced};
}

export function gharibOutputs(): Outputs {
  const outputs: Outputs = {};
  const morphology = readFileSync('data/quran/quranic-corpus-morphology-0.4.txt', 'utf8');
  const ayat = withRoots(pageAyat(mushafPages()), morphology, corpusWordsAt);
  const mufradatEntries = readMufradat(load(BOOKS.mufradat));
  const headings = new Map<string, number[]>();
  mufradatEntries.forEach(([heading], at) => { const key = letters(heading); headings.set(key, [...(headings.get(key) ?? []), at]); });
  const BUCKWALTER: Record<string, string> = {
    "'": 'ء', '>': 'أ', '&': 'ؤ', '<': 'إ', '}': 'ئ', A: 'ا', b: 'ب', p: 'ة', t: 'ت', v: 'ث', j: 'ج', H: 'ح', x: 'خ', d: 'د', '*': 'ذ',
    r: 'ر', z: 'ز', s: 'س', $: 'ش', S: 'ص', D: 'ض', T: 'ط', Z: 'ظ', E: 'ع', g: 'غ', f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م',
    n: 'ن', h: 'ه', w: 'و', Y: 'ى', y: 'ي',
  };
  const ALIASES: Record<string, string> = {
    جزي: 'جزا', سوي: 'سوا', رضو: 'رضي', غشو: 'غشي', لهو: 'لهى', ضحو: 'ضحى', تسع: 'تسعة', شفي: 'شفا', عثو: 'عثى', خنزر: 'خنزير',
    قصو: 'قصى', لفو: 'لفى', حوط: 'حيط', مطو: 'مطى', سجو: 'سجى', موه: 'ماء', سوع: 'ساعة', خور: 'خوار', حوي: 'حوايا', ارك: 'أريك',
    برهن: 'بره', صلصل: 'صلل', ذبذب: 'ذب', كبكب: 'كب', زحزح: 'زحح', حصحص: 'حصَ', رفرف: 'رف', صفصف: 'صف', تيه: 'التيه', يمم: 'اليم', صلي: 'صلا', زني: 'زنا',
  };
  const words: Record<string, number[]> = {};
  let rooted = 0;
  let linked = 0;
  const several = new Map<string, number>();
  const none = new Map<string, number>();
  for (const ayah of ayat) {
    const length = ayah.words.length;
    const links = Array.from({ length }, (_, at) => {
      const roots = ayah.roots?.[at] ? [ayah.roots[at]!] : [];
      if (roots.length !== 1) return -1;
      rooted++;
      const root = [...roots[0]].map(c => BUCKWALTER[c] ?? c).join('');
      const alias = ALIASES[root];
      const fits = alias ? mufradatEntries.flatMap(([heading], at) => (heading === alias ? [at] : [])) : headingsFor(root, headings);
      if (fits.length === 1) { linked++; return fits[0]; }
      (fits.length ? several : none).set(root, ((fits.length ? several : none).get(root) ?? 0) + 1);
      return -1;
    });
    if (links.some(link => link >= 0)) words[ayah.key] = links;
  }
  for (const [root, heading] of Object.entries(ALIASES)) if (mufradatEntries.filter(([h]) => h === heading).length !== 1) throw new Error(`alias ${root}: no single heading ${heading}`);
  const mufradat: MufradatData = { source: { book: BOOKS.mufradat.id, sha: BOOKS.mufradat.sha }, entries: mufradatEntries, words };

  for (const [name, data, type] of [['mufradat', mufradat, 'MufradatData']] as const) {
    outputs[`shared/data/quran/${name}.js`] = `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`;
    outputs[`shared/data/quran/${name}.d.ts`] = `// Generated next to this file by \`npm run graph:build -- --artifact=quran:gharib\`.\nimport type { ${type} } from '../../quran/gharib';\ndeclare const data: ${type};\nexport default data;\n`;
  }

  const mushaf = ayat.flatMap(({ key, words }) => {
    const [surah, ayah] = key.split(':').map(Number);
    return words.map((text, at): MushafWord => ({ surah, ayah, text, at, skeleton: skeleton(text) }));
  });
  const books: MeaningBooks = {
    gharib: gharibBook(load(BOOKS.gharib), buildMeanings(mushaf, ayat).gharib),
    mufradat: mufradatBook(load(BOOKS.mufradat), mufradat),
  };
  outputs['shared/data/quran/meaningBooks.json'] = `${JSON.stringify(books)}\n`;

  const top = (map: Map<string, number>) => [...map].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([root, count]) => `${root} ${count}`).join('، ');
  console.log(`mufradat: ${mufradatEntries.length} articles; ${rooted} page words with one root, ${linked} linked to one article`);
  console.log(`  roots with several headings: ${several.size} (${top(several)})`);
  console.log(`  roots with no heading: ${none.size} (${top(none)})`);
  return outputs;
}

if (process.argv[1]?.endsWith('buildGharib.ts')) writeBuild('quran:gharib', ['data/quran/quranic-corpus-morphology-0.4.txt', 'scripts/quran/meaningReview.json'], gharibOutputs);
