import { printedWords } from '../quran/normalize';

const ONE_LETTER = /^\p{L}$/u;
const ARTICLE = /^[وف]?(?:[بك]?ال|لل)(?=..)/;
const NAME_OF_ALLAH = /^[وف]?[وبتل]?ا?لله$/;
const JOINED_AND = /^[وف](?=...)/;
const JOINED_TO = /^[بل](?=...)/;
const WHOLE = new Set(['الله', 'اللهم', 'الذي', 'التي', 'الذين', 'واحد', 'واحده', 'بلال', 'بعده', 'بعدي', 'بعدها', 'بعدهم', 'وضوء', 'فلانا']);

export type Span = { from: number; to: number };

export const wordsOf = (text: string) => printedWords(text).map(({ word }) => word);

function withoutArticle(word: string) {
  if (WHOLE.has(word) || NAME_OF_ALLAH.test(word)) return word;
  const bare = word.replace(ARTICLE, '');
  return bare !== word && WHOLE.has(`ال${bare}`) ? `ال${bare}` : bare;
}

// see docs/adr/0041-one-search-finds-whole-words.md
export function wordForms(word: string): string[] {
  if (WHOLE.has(word)) return [];
  if (NAME_OF_ALLAH.test(word)) return ['الله'];
  const alone = word.replace(JOINED_AND, '');
  const bare = withoutArticle(word);
  const forms = bare !== word ? [alone, bare] : [alone, WHOLE.has(alone) ? alone : alone.replace(JOINED_TO, '')];
  return [...new Set(forms)].filter(form => form !== word);
}

export type AskedWord = { word: string; forms: string[]; begun: boolean };

export function askedWords(query: string): AskedWord[] {
  const words = wordsOf(query).filter(word => !ONE_LETTER.test(word));
  return words.map((word, at) => ({ word, forms: [...new Set([word, withoutArticle(word)])], begun: at === words.length - 1 }));
}

const isTyped = (word: string, asked: AskedWord) => (asked.begun ? word.startsWith(asked.word) : word === asked.word);
const isFound = (word: string, asked: AskedWord) =>
  [word, ...wordForms(word)].some(form => asked.forms.some(wanted => (asked.begun ? form.startsWith(wanted) : form === wanted)));

export function matchedWords(printed: string, query: string): Span[] {
  const words = printedWords(printed);
  const asked = askedWords(query);
  const together = asked.length < 2 ? [] : words.flatMap((_, at) => {
    const run = words.slice(at, at + asked.length);
    return run.length === asked.length && run.every(({ word }, i) => isTyped(word, asked[i])) ? run : [];
  });
  const found = together.length ? together : words.filter(({ word }) => asked.some(each => isFound(word, each)));
  return [...new Set(found)].map(({ from, to }) => ({ from, to }));
}
