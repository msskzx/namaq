import { declinedNames, nameForms, namesApart, waysWritten } from '../quran/joinedNames';
import { printedLetters, printedWords, type PrintedLetter, type PrintedWord } from '../quran/normalize';

const WAITS = /^(?:\p{L}|ال)$/u;
const SHORTEST_BEGUN_FORM = 3;

const NAME_OF_ALLAH = /^[وف]?[وبتل]?ا?لله$/;
const AND_BEFORE_NAME = /^[وف]/;
const ARTICLE = /^([بك]?)ال(?=..)/;
const ARTICLE_AFTER_LAM = /^لل(?=..)/;
const BEFORE_ARTICLE = /^[وف](?=[بك]?ال..|لل..)/;
const PARTICLES = '(?:ان|من|ما|لا|لم|لن|هو|هي|هم|قد|في|عن|لو|هل|كل|اذ)$';
const JOINED_AND = new RegExp(`^[وف](?=...|${PARTICLES})`);
const JOINED_TO = new RegExp(`^[بل](?=...|${PARTICLES})`);
const SAID: Record<string, PrintedLetter['says'][]> = { و: ['فتح'], ف: ['فتح'], ك: ['فتح'], ب: ['كسر'], ل: ['كسر'] };
const SUN_LETTERS = 'تثدذرزسشصضطظلن';
const WHOLE = new Set([
  'الله', 'اللهم', 'الذي', 'التي', 'الذين',
  'اليه', 'اليها', 'اليهم', 'اليهن', 'اليهما', 'اليك', 'اليكم', 'اليكما', 'الينا',
  'والد', 'والده', 'والدها', 'والدهم', 'والدي', 'والدك', 'والديه', 'والدته',
  'واحد', 'واحده', 'بلال', 'بعده', 'بعدي', 'بعدها', 'بعدهم', 'وضوء', 'فلانا',
]);

export type Span = { from: number; to: number };

const isJoined = (word: string, letters: PrintedLetter[], at: number) => !letters[at] || letters[at].says === null || (SAID[word[at]]?.includes(letters[at].says) ?? false);
const hasVowel = (letter?: PrintedLetter) => !!letter && letter.says !== null && letter.says !== 'سكون';

function isArticle(word: string, letters: PrintedLetter[], alif: number) {
  const [lam, next] = [letters[alif + 1], letters[alif + 2]];
  if (!letters[alif] || !lam || !next) return false;
  if (letters[alif].hamza || letters[alif].says === 'كسر' || letters[alif].says === 'ضم') return false;
  if (hasVowel(lam)) return word[alif + 2] === 'ا';
  return !(lam.says === 'سكون' && SUN_LETTERS.includes(word[alif + 2]) && !next.doubled);
}

function withoutArticle(word: string, letters: PrintedLetter[], at: number): string[] {
  const rest = word.slice(at);
  if (WHOLE.has(rest)) return [];
  const article = rest.match(ARTICLE);
  const afterLam = !article && ARTICLE_AFTER_LAM.test(rest);
  if (!article && !afterLam) return [];
  if ((afterLam || article![1]) && !isJoined(word, letters, at)) return [];
  if (article && !isArticle(word, letters, at + article[1].length)) return [];
  const bare = rest.slice(article ? article[0].length : 2);
  if (WHOLE.has(`ال${bare}`)) return [`ال${bare}`];
  if (article) return [bare];
  const lam = letters[at + 1];
  if (!lam) return [bare];
  if (lam.doubled || hasVowel(lam)) return [`ل${bare}`];
  return lam.says === 'سكون' || letters[at + 2]?.doubled ? [bare] : [bare, `ل${bare}`];
}

const beginsWithItsOwnWaw = (word: string, letters: PrintedLetter[]) =>
  /^[وف]ال./.test(word) && !!letters[1] && !letters[1].hamza && hasVowel(letters[2]) && !letters[2]?.doubled && word[3] !== 'ا';

// see docs/adr/0041-one-search-finds-whole-words.md
export function wordForms({ word, printed }: Pick<PrintedWord, 'word' | 'printed'>): string[] {
  if (WHOLE.has(word)) return [];
  if (NAME_OF_ALLAH.test(word)) return [...new Set([word.replace(AND_BEFORE_NAME, ''), 'الله'])].filter(form => form !== word);
  const letters = printedLetters(printed);
  if (beginsWithItsOwnWaw(word, letters)) return [];
  const at = JOINED_AND.test(word) && isJoined(word, letters, 0) ? 1 : 0;
  const alone = word.slice(at);
  const bare = withoutArticle(word, letters, at);
  const joinedTo = !bare.length && !WHOLE.has(alone) && JOINED_TO.test(alone) && isJoined(word, letters, at) ? [alone.slice(1)] : [];
  return [...new Set([alone, ...bare, ...joinedTo])].filter(form => form !== word);
}

export type AskedForm = { form: string; begun: boolean };
export type AskedWord = { word: string; forms: AskedForm[]; apart: string[]; begun: boolean };

export function askedForms({ word, printed }: Pick<PrintedWord, 'word' | 'printed'>, begun: boolean): AskedForm[] {
  const also = begun ? [] : nameForms(word).filter(form => form !== word).map(form => ({ form, begun }));
  return [{ form: word, begun }, ...also, ...bareForms(word, printed).map(form => ({ form, begun: begun && form.length >= SHORTEST_BEGUN_FORM }))];
}

function bareForms(word: string, printed: string): string[] {
  if (WHOLE.has(word) || NAME_OF_ALLAH.test(word)) return [];
  const letters = printedLetters(printed);
  if (beginsWithItsOwnWaw(word, letters)) return [];
  return withoutArticle(word, letters, BEFORE_ARTICLE.test(word) && isJoined(word, letters, 0) ? 1 : 0);
}

export const waits = (word: string) => WAITS.test(word);

export function onlyWaits(query: string): boolean {
  const words = printedWords(query);
  return words.length > 0 && words.every(({ word }) => waits(word));
}

export function askedWords(query: string): AskedWord[] {
  const words = printedWords(query).filter(({ word }) => !waits(word));
  return words.map((asked, at) => {
    const begun = at === words.length - 1;
    const [, ...apart] = waysWritten(asked.word);
    return { word: asked.word, begun, forms: askedForms(asked, begun), apart: apart.map(way => way.trim()) };
  });
}

export const typedWays = (asked: AskedWord[]) => {
  const typed = asked.map(({ word }) => word).join(' ');
  const ways = [typed, namesApart(typed)].filter(way => way !== null);
  return [...new Set([...ways, ...ways.flatMap(declinedNames)])];
};

function runsOf(words: PrintedWord[], way: string, begun: boolean): PrintedWord[] {
  const typed = way.split(' ');
  return words.flatMap((_, at) => {
    const run = words.slice(at, at + typed.length);
    const holds = run.length === typed.length && run.every(({ word }, i) => (begun && i === typed.length - 1 ? word.startsWith(typed[i]) : word === typed[i]));
    return holds ? run : [];
  });
}

export const isAsked = (forms: string[], asked: AskedForm[]) =>
  forms.some(form => asked.some(wanted => (wanted.begun ? form.startsWith(wanted.form) : form === wanted.form)));
const isFound = (word: PrintedWord, asked: AskedWord) => isAsked([word.word, ...wordForms(word)], asked.forms);

export function matchedWords(printed: string, query: string): Span[] {
  const words = printedWords(printed);
  const asked = askedWords(query);
  const together = asked.length < 2 ? [] : typedWays(asked).flatMap(way => runsOf(words, way, true));
  const apart = new Set(asked.flatMap(each => each.apart.flatMap(way => runsOf(words, way, each.begun))));
  const found = together.length ? together : words.filter(word => apart.has(word) || asked.some(each => isFound(word, each)));
  return [...new Set(found)].map(({ from, to }) => ({ from, to }));
}
