// see docs/data-pipelines.md

const MARK = /[ً-ْٰ]/;

export interface VowelledWord { readonly letters: string; readonly marks: readonly string[] }

export function vowelledWords(text: string): VowelledWord[] {
  return text.replace(/ـ/g, '').split(/[^ء-يً-ْٰ]+/).filter(token => /[ء-ي]/.test(token)).map(token => {
    let letters = '';
    const marks: string[] = [];
    for (const char of token) {
      if (MARK.test(char)) { if (marks.length) marks[marks.length - 1] += char; continue; }
      letters += char;
      marks.push('');
    }
    return { letters, marks: marks.map(set => [...set].sort().join('')) };
  });
}

export const isVowelled = (word: VowelledWord) => word.marks.some(Boolean);

const within = (some: string, all: string) => [...some].every(mark => all.includes(mark));

export function vowelConflict(ours: VowelledWord, theirs: VowelledWord): boolean {
  if (ours.letters !== theirs.letters) return false;
  return ours.marks.slice(0, -1).some((mark, i) => mark && theirs.marks[i] && !within(mark, theirs.marks[i]) && !within(theirs.marks[i], mark));
}
