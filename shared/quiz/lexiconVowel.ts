// see docs/plans/language-quizzes.md
import data from '../data/lexicon/mukhtar';
import { isGenitive, markless, vowelOf } from '../quran/normalize';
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
export const MEANING = `(?!(?:أيضا|مثل|جمع|واحد|فيهما|فيه|في|من|أي|وهو|وهي|فهو|فهي|لغة|مصدر|مثله|مخففة|مخفف|مشددة|مشدد|ممدود|مقصور)(?=[\\s.,،:]|$))([^.,،:;؛()\\s][^.,،:;؛()]*?)(?=\\s*[;؛]|\\s+(?:وبابه|وأصله|ويقال|والعامة|وربما|وفي|وقرئ|وقوله|وبجمعه|ولك|وجمع|وجمعه|من\\s+قولهم|وهو\\s+(?:في|فعليل|فعيل|مولد)|وب(?:سكون|فتح|كسر|ضم)ها)(?=[\\s.,،:]|$)|${STOP.slice(3, -1)})`;
const VOWELLED = () => new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+(${SAID})\\s+${MEANING}`, 'gdu');
const NOTE = /(?:^|\s)(?:قال\s|معروفة?$|مشدد|مخفف|و?ال(?:فتح|كسر|ضم)|و?بال(?:فتح|كسر|ضم|[حخبتثرطظفيه]اء|جيم|دال|ذال|زاي|سين|شين|صاد|ضاد|عين|غين|قاف|كاف|لام|ميم|نون|واو|همز|تشديد|تخفيف|مد|قصر)|و?ب(?:فتح|كسر|ضم)\s)/u;
const ANOTHER = /(?:^|\s)(?:منه|منها)(?:\s|$)|^[^\s]+[^ة\s]ه(?:\s|$)|(?:^|\s)(?!(?:به|بها|فيه|فيها|عليه|عليها|له|لها|عنه|عنها|إليه|إليها)$)\S+[^ة\s]ه(?:ا|م|ما)?$/u;
const HAMZA = /^[أإآءؤئ]/u;
const LONGEST = 8;

export const plainMeaning = (meaning: string, own: string, after: string) =>
  meaning.split(/\s+/u).length <= LONGEST && !/(?:^|\s)(?:الذي|التي|الذين|من|في|على|عن|إلى|قولهم|تعالى|ولا|لا|أو|ما|إذا|كما|مثل|وهو|وهي)$/u.test(meaning) && !/^و/u.test(meaning) && !/^\s+و?\(/u.test(after) && !meaning.includes(own) && !NOTE.test(meaning) && !ANOTHER.test(meaning);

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
      if (HAMZA.test(own) || !plainMeaning(meaning, own, after)) return [];
      if (named && (LETTER_NAMES[named] !== own[0] || own.split(own[0]).length > 2)) return [];
      const [wordFrom, wordTo] = match.indices![1] as [number, number];
      const printed = text.slice(...place(wordFrom, wordTo));
      const answers = vowelsSaid(said);
      const shown = vowelOf(printed, 2);
      if (isGenitive(printed) || !answers.length || !shown || !answers.includes(shown)) return [];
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
    key: `${LEXICON_VOWEL}:${pair.at}:${ownOf(pair)}`,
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
