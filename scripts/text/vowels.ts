// see docs/data-pipelines.md

const MARK = /[ً-ْٰ]/;
const VOWEL = /[ً-ِ]/g;
const FOLD: Record<string, string> = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'ء', 'ئ': 'ء' };

export interface Letter { readonly ch: string; readonly marks: string }
export interface VowelledWord { readonly letters: readonly Letter[] }
export type VowelKind = 'vowel' | 'sukun' | 'shadda' | 'hamza';
export interface VowelDifference { readonly kind: VowelKind; readonly ending: boolean }

export function vowelledWords(text: string): VowelledWord[] {
  return text.normalize('NFC').replace(/ـ/g, '').split(/[^ء-يً-ْٰ]+/).filter(token => /[ء-ي]/.test(token)).map(token => {
    const letters: { ch: string; marks: string }[] = [];
    for (const char of token) {
      if (MARK.test(char)) { if (letters.length) letters[letters.length - 1].marks += char; continue; }
      letters.push({ ch: char, marks: '' });
    }
    return { letters };
  });
}

export const shown = (word: VowelledWord) => word.letters.map(letter => letter.ch + letter.marks).join('');
const vowelOf = (letter: Letter) => letter.marks.match(VOWEL)?.join('') ?? '';
const folded = (word: VowelledWord) => word.letters.map(letter => FOLD[letter.ch] ?? letter.ch).join('');
export const isVowelled = (word: VowelledWord) => word.letters.some(letter => letter.marks);
export const twoVowels = (word: VowelledWord) => word.letters.some(letter => (letter.marks.match(/[ً-ِْ]/g)?.length ?? 0) > 1);

export function needsNoVowel(word: VowelledWord) {
  return word.letters.slice(0, -1).every((letter, i) => letter.ch === 'ا' || word.letters[i + 1].ch === 'ا');
}

const SEATS = 'أإآ';
const startsWithWasl = (word: VowelledWord | undefined) => word?.letters[0]?.ch === 'ا' && !word.letters[0].marks;

function letterDifference(a: Letter, b: Letter): VowelKind | null {
  if (a.ch !== b.ch) return SEATS.includes(a.ch) && SEATS.includes(b.ch) ? 'hamza' : null;
  const [va, vb] = [vowelOf(a), vowelOf(b)];
  const [sa, sb] = [a.marks.includes('ْ'), b.marks.includes('ْ')];
  if (va && vb && ![...va].some(vowel => vb.includes(vowel))) return 'vowel';
  if ((va && sb) || (vb && sa)) return 'sukun';
  if (va && vb && a.marks.includes('ّ') !== b.marks.includes('ّ')) return 'shadda';
  return null;
}

export function vowelDifferences(ours: VowelledWord, theirs: VowelledWord, next?: VowelledWord): VowelDifference[] {
  if (folded(ours) !== folded(theirs)) return [];
  const last = ours.letters.length - 1;
  return ours.letters.flatMap((letter, i) => {
    const kind = letterDifference(letter, theirs.letters[i]);
    if (!kind) return [];
    if (i === last && kind !== 'hamza' && kind !== 'shadda' && startsWithWasl(next)) return [];
    return [{ kind, ending: i === last && kind !== 'hamza' }];
  });
}
