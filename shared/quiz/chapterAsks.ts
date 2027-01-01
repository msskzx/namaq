import type { SahihIndex, SahihKitab } from '../sahih';
import { normalizeWord } from '../quran/normalize';

const CHOICES = 4;
const seen = new Map<string, string[]>();
const words = (text: string) => seen.get(text) ?? seen.set(text, wordsOf(text)).get(text)!;
const wordsOf = (text: string) => text.split(/\s+/).map(word => normalizeWord(word).replace(/[^ء-ي]/g, '').replace(/^(?:[وفبلك]?ال)(?=\S{2})/, ''))
  .filter(word => word && word !== 'باب' && word !== 'كتاب' && word !== 'ابواب');

const LITTLE = new Set(['في', 'من', 'ما', 'عن', 'علي', 'الي', 'وغيرها', 'وغيره', 'رضي', 'الله', 'تعالي', 'عنهم', 'جاء']);
const core = (word: string) => word.replace(/^[وفبلك]?(?:ال|لل)/, '').replace(/(?:ات|ه|ها|هم|ين|ون)$/, '') || word;

const skeletons = new Map<string, string>();
const skeleton = (word: string) => skeletons.get(word) ?? skeletons.set(word, core(word).replace(/[اويىءئؤةهت]/g, '')).get(word)!;
const near = (a: string, b: string) => a.includes(b) || (a.length >= 3 && b.includes(a))
  || (skeleton(a).length >= 3 && skeleton(b).length >= 3 && (skeleton(a).includes(skeleton(b)) || skeleton(b).includes(skeleton(a))));
const kitabWords = new Map<SahihKitab, string[]>();
const cores = new Map<string, string[]>();
const named = (kitab: SahihKitab, title: string) => {
  const mine = cores.get(title) ?? cores.set(title, words(title).map(core)).get(title)!;
  if (!kitabWords.has(kitab)) kitabWords.set(kitab, words(kitab.title).filter(word => !LITTLE.has(word)).map(core).filter(word => word.length >= 2));
  return kitabWords.get(kitab)!.some(word => mine.some(other => near(other, word)));
};
const MISPRINTED = new Set(['كتاب الحولات']);
const AYAH_CHAPTERS = 'كتاب تفسير القران';
const ALIKE = 0.75;
const plain = (title: string) => title.split(/\s+/).map(word => normalizeWord(word).replace(/[^ء-ي]/g, '')).join(' ').trim();
export const isKitab = (title: string) => /^(?:كتاب|ابواب|فضائل|بدء) /.test(plain(title)) && !MISPRINTED.has(plain(title));
export type SahihAsk = [n: number, i: number, ...kept: number[]];

export function chapterAsks(books: readonly Pick<SahihIndex, 'slug' | 'kitabs'>[]): Record<string, SahihAsk[]> {
  return Object.fromEntries(books.map(book => {
    const homes = new Map<string, Set<number>>();
    for (const kitab of book.kitabs) for (const bab of kitab.babs) {
      const key = words(bab.title).join(' ');
      homes.set(key, (homes.get(key) ?? new Set()).add(kitab.n));
    }
    const titles = new Map(book.kitabs.map(kitab => [kitab, kitab.babs.map(bab => new Set(words(bab.title)))]));
    const alike = (kitab: SahihKitab, asked: string[]) => titles.get(kitab)!.some(title => asked.filter(word => title.has(word)).length >= asked.length * ALIKE);
    return [book.slug, book.kitabs.filter(kitab => isKitab(kitab.title) && plain(kitab.title) !== AYAH_CHAPTERS).flatMap(kitab => kitab.babs.flatMap((bab, i): SahihAsk[] => {
      const said = words(bab.title);
      if (said.length < 3 || !bab.from || named(kitab, bab.title)) return [];
      if (/^و?(?:قول|قوله|قولوا|حدثنا)$/.test(said[0] ?? '') || /﴿/.test(bab.title)) return [];
      if (said.some(word => /^حدثن[اي]$/.test(word)) || isKitab(bab.title)) return [];
      const kept = book.kitabs.filter(other => other !== kitab && (!isKitab(other.title) || homes.get(said.join(' '))!.has(other.n) || named(other, bab.title) || alike(other, said.filter(word => !LITTLE.has(word))))).map(other => other.n);
      return book.kitabs.length - 1 - kept.length >= CHOICES - 1 ? [[kitab.n, i, ...kept]] : [];
    }))];
  }));
}
