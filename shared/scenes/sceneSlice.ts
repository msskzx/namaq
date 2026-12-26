import { bareHadith } from '../hadith';

export type SceneSource = { book: 'bukhari' | 'muslim' | 'tirmidhi' | 'siyar'; n: number; opens: string; ends?: string };

function find(source: string, words: string, from: number): number {
  const kept: number[] = [];
  let bare = '';
  for (let i = 0; i < source.length; i++) {
    const letter = bareHadith(source[i]);
    if (letter) { bare += letter; kept.push(i); }
  }
  const at = bare.indexOf(bareHadith(words), kept.findIndex(i => i >= from));
  return at < 0 ? -1 : kept[at];
}

function endAfter(source: string, words: string, start: number): number {
  const at = find(source, words, start);
  if (at < 0) return -1;
  const letters = bareHadith(words).length;
  let seen = 0;
  let i = at;
  while (seen < letters) if (bareHadith(source[i++])) seen++;
  while (i < source.length && !bareHadith(source[i]) && source[i] !== ' ') i++;
  return i;
}

export function cutBetween(source: string, opens: string, ends: string, after = 0): { from: number; text: string } {
  const from = find(source, opens, after);
  const to = from < 0 ? -1 : endAfter(source, ends, from);
  if (to < 0) throw new Error(`no «${opens}» … «${ends}» in the text`);
  return { from, text: source.slice(from, to) };
}

const NUMBERED = /^[٠-٩]+ - /;
const ISNAD_OPENINGS = ['حدثنا', 'حدثني', 'وقال عبدان أخبرني'];

function isnadFrom(source: string, text: SceneSource, start: number): string | undefined {
  if (text.book === 'siyar') return undefined;
  const line = source.lastIndexOf('\n', start) + 1;
  const head = source.slice(line, start);
  const isnad = head.replace(NUMBERED, '').replace(/[\s«"]+$/, '').trim();
  if (!ISNAD_OPENINGS.some(words => bareHadith(isnad).startsWith(words))) throw new Error(`${text.book} ${text.n}: no printed isnad before «${text.opens}»`);
  return isnad;
}

export function sliceSceneText(text: SceneSource, source: string): { text: string; isnad?: string } {
  const start = find(source, text.opens, 0);
  const closes = source.lastIndexOf('»');
  const end = text.ends ? endAfter(source, text.ends, start) : start < source.indexOf('«') ? closes + 1 : closes;
  if (start < 0 || end <= start) throw new Error(`${text.book} ${text.n} does not hold «${text.opens}» … «${text.ends ?? '»'}»`);
  const isnad = isnadFrom(source, text, start);
  return { text: source.slice(start, end), ...(isnad && { isnad }) };
}
