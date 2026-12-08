// see docs/plans/language-quizzes.md
import data from '../data/lexicon/mukhtar';
import { isAccusative, isGenitive, markless, vowelOf } from '../quran/normalize';
import { mukhtarFold } from '../lexicon/mukhtar';
import { spelledIn } from './lexiconRoot';
import { shuffle, type Random } from './random';
import { source, STOP, unstore, type Pair, type StoredPair } from './lexiconPairs';
import { POOLS } from './poolData';
import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';

export const LEXICON_VOWEL = 'LEXICON_VOWEL';
export const LEXICON_VOWEL_NAME = 'كيف يُضبط؟';

const VOWELS = ['فتح', 'كسر', 'ضم'] as const;
type Vowel = (typeof VOWELS)[number];
const LABEL: Record<Vowel, string> = { فتح: 'بالفتح', كسر: 'بالكسر', ضم: 'بالضم' };
const LETTER_NAMES: Record<string, string> = {
  الباء: 'ب', التاء: 'ت', الثاء: 'ث', الجيم: 'ج', الحاء: 'ح', الخاء: 'خ', الدال: 'د', الذال: 'ذ', الراء: 'ر', الزاي: 'ز', السين: 'س', الشين: 'ش', الصاد: 'ص',
  الضاد: 'ض', الطاء: 'ط', الظاء: 'ظ', العين: 'ع', الغين: 'غ', الفاء: 'ف', القاف: 'ق', الكاف: 'ك', اللام: 'ل', الميم: 'م', النون: 'ن', الهاء: 'ه', الواو: 'و', الياء: 'ي',
};
const V = '(فتح|كسر|ضم)';
const SAID = `(?:بال${V}(?:\\s+وال${V})?|ب${V}\\s+(ال\\S+)(?:\\s+و${V}ها)?)(?:\\s+وال(?:تشديد|مد|قصر))?`;
export const MEANING = `(?!(?:أيضا|مثل|جمع|واحد|فيهما|فيه|في|من|أي|وهو|وهي|فهو|فهي|لغة|لغتان|مصدر|مثله|مخففة|مخفف|مشددة|مشدد|ممدود|مقصور)(?=[\\s.,،:]|$))([^.,،:;؛()\\s][^.,،:;؛()]*?)(?=\\s*[;؛]|\\s+(?:قيل|وحكى|وروى|وأنشد|فإذا|وإذا|وبابه|وأصله|ويقال|والعامة|وربما|وفي|وقرئ|وقوله|وبجمعه|ولك|وجمع|وجمعه|من\\s+قولهم|وهو\\s+(?:في|فعليل|فعيل|مولد)|وب(?:سكون|فتح|كسر|ضم)ها)(?=[\\s.,،:]|$)|${STOP.slice(3, -1)})`;
const VOWELLED = () => new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+(${SAID})\\s+${MEANING}`, 'gdu');
const NOTE = /(?:^|\s)(?:و?قال(?:\s|$)|لغة|لغتان|مهموز|كما\s+مر|الهمز|اسم\s+جنس|و?(?:فتح|كسر|ضم)(?:ها|ه)?(?:\s|$)|معروفة?$|مشدد|مخفف|و?ال(?:فتح|كسر|ضم)|و?بال(?:فتح|كسر|ضم|[حخبتثرطظفيه]اء|جيم|دال|ذال|زاي|سين|شين|صاد|ضاد|عين|غين|قاف|كاف|لام|ميم|نون|واو|همز|تشديد|تخفيف|مد|قصر)|و?ب(?:فتح|كسر|ضم)\s)/u;
const ANOTHER = /(?:^|\s)(?:منه|منها)(?:\s|$)|^[^\s]+[^ة\s]ه(?:\s|$)|(?:^|\s)(?!(?:به|بها|فيه|فيها|عليه|عليها|له|لها|عنه|عنها|إليه|إليها)$)\S+[^ة\s]ه(?:ا|م|ما)?$/u;
const HAMZA = /^[أإآءؤئ]/u;
const LONGEST = 8;

const SPELLING_ROOM = 3;
const PREFIX = /^(?:وال|بال|كال|فال|لل|ال|و)/u;
const spellings = (root: string) => [...new Set([root, root.replace(/(.)\1$/u, '$1')])];
export const spellsRoot = (meaning: string, root: string) =>
  meaning.split(/\s+/u).map(mukhtarFold).flatMap(word => [word, word.replace(PREFIX, '')]).some(word => spellings(root).some(each => word.length <= each.length + SPELLING_ROOM && spelledIn(each, word)));

export const opensClause = (bare: string, at: number) => {
  const lead = bare.slice(0, at).replace(/\s+$/u, '');
  return !lead || /[.،:؛]$/u.test(lead) || (/(?:^|\s)و$/u.test(lead) && !/\)\s*و$/u.test(lead));
};
export const plainWord = (printed: string) => !isGenitive(printed) && !isAccusative(printed);

export const plainMeaning = (meaning: string, own: string, after: string, root: string) =>
  !spellsRoot(meaning, root) && meaning.split(/\s+/u).length <= LONGEST && !/(?:^|\s)(?:الذي|التي|الذين|من|في|على|عن|إلى|قولهم|تعالى|ولا|لا|أو|ما|إذا|كما|مثل|وهو|وهي|أي|قيل|قالوا|حتى|أيضا)$/u.test(meaning) && !/^و/u.test(meaning) && !/^\s+و?\(/u.test(after) && !meaning.includes(own) && !NOTE.test(meaning) && !ANOTHER.test(meaning);

const nextHeadword = (after: string, word: string) => {
  const next = [...after.matchAll(/\(([^()]+)\)/gu)].find(each => each[1] !== word);
  return next ? after.slice(0, next.index) : after;
};
const SAME_SENSE = (word: string, bareOf = `(?:ال)?${word.slice(2)}`) =>
  new RegExp(`(?:(?:وكذا|يقول|يقولون|هي|حكى[^.()]{0,30}?:):?\\s*\\(?${bareOf}\\)?\\s+(?:بال|ب)(فتح|كسر|ضم)|\\(?${bareOf}\\)?\\s+(?:بال|ب)(فتح|كسر|ضم)\\S*\\s+لغ(?:ة|تان))`, 'gu');
export const otherReading = (bare: string, word: string, after: string, answers: Vowel[]) => {
  const named = [...bare.matchAll(SAME_SENSE(word))].map(each => each[1] ?? each[2]);
  const alsoSaid = [...nextHeadword(after, word).matchAll(/(?:^|\s)و(?:ال|ب|بال)?(فتح|كسر|ضم)(?:ها|ه)?\s+لغ(?:ة|تان)/gu)].map(each => each[1]);
  return [...named, ...alsoSaid].some(vowel => !answers.includes(vowel as Vowel));
};

export const vowelsSaid = (said: string): Vowel[] => VOWELS.filter(vowel => said.includes(vowel));

export function vowelScan(): StoredPair[] {
  return data.entries.flatMap((entry, at) => {
    const text = entry[4];
    const { bare, place } = markless(text);
    return [...bare.matchAll(VOWELLED())].flatMap(match => {
      const [word, said, meaning] = [match[1], match[2], match[8]];
      const own = word.slice(2);
      const named = match[5] && match[6];
      const after = bare.slice(match.index + match[0].length);
      if (HAMZA.test(own) || !opensClause(bare, match.index) || !plainMeaning(meaning, own, after, mukhtarFold(entry[0]))) return [];
      if (named && (LETTER_NAMES[named] !== own[0] || own.split(own[0]).length > 2)) return [];
      const [wordFrom, wordTo] = match.indices![1] as [number, number];
      const printed = text.slice(...place(wordFrom, wordTo));
      const answers = vowelsSaid(said);
      const shown = vowelOf(printed, 2);
      if (!plainWord(printed) || !answers.length || !shown || !answers.includes(shown) || otherReading(bare, word, after, answers)) return [];
      const span = (group: number) => place(...(match.indices![group] as [number, number]));
      return [{ at, word: span(1), said: span(2), other: span(8), quote: place(match.index, match.index + match[0].length) }];
    });
  });
}

let vowelled: Pair[] | undefined;
export const vowelPairs = () => (vowelled ??= POOLS.lexicon.vowel.map(unstore));

const ownOf = (pair: Pair) => markless(pair.word).bare.slice(2);

function question(pair: Pair): ChoiceQuestion {
  const correctAnswers = vowelsSaid(markless(pair.said).bare).map(vowel => LABEL[vowel]);
  return {
    key: `${LEXICON_VOWEL}:${pair.at}:${pair.word}:${pair.other}`,
    family: LEXICON_VOWEL,
    promptArabic: `كيف يُضبط أوّل «${ownOf(pair)}» بمعنى «${pair.other}» في مختار الصحاح؟ اختر كل ما يصح.`,
    choices: VOWELS.map(vowel => ({ value: LABEL[vowel], labelArabic: LABEL[vowel] })),
    correctAnswer: correctAnswers.join(PICKS),
    correctAnswers,
    look: { view: 'lexicon', at: pair.at },
    sources: source(pair),
    evidence: { claimKeys: [] },
  };
}

export const lexiconVowelQuiz: ChoiceKind = {
  id: LEXICON_VOWEL,
  name: LEXICON_VOWEL_NAME,
  party: true,
  questions: (_scope, _difficulty, random: Random, limit = Infinity) => shuffle(vowelPairs(), random).slice(0, limit).map(question),
  count: () => vowelPairs().length,
};
