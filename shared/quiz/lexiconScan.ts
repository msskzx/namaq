import { markless, isAccusative, isGenitive, unended, vowelOf, rootLetters } from '../quran/normalize';
import { fold as mukhtarFold, headingOf } from '../lexicon/entry';
import { fixedOrder, keptPlace } from './random';

type Entry = { heading: string; raw: string };

export const WRONG = 3;

export type Pair = { at: number; word: string; other: string; said: string; quote: string; by?: string };

type Span = [number, number];
export type StoredPair = { at: number; word: Span; other: Span; said: Span; quote: Span; by?: Span };

type Make = (place: (group: number) => Span, stretch: Span, at: number) => StoredPair;

function scan(entry: Entry, at: number, pattern: RegExp, make: Make): StoredPair[] {
  const { bare, place: placeOf } = markless(entry.raw);
  const found: StoredPair[] = [];
  for (const match of bare.matchAll(pattern)) {
    const groupAt = (group: number) => {
      let from = 0;
      for (let earlier = 1; earlier < group; earlier++) from = match[0].indexOf(match[earlier], from) + match[earlier].length;
      return match.index + match[0].indexOf(match[group], from);
    };
    const place = (group: number) => placeOf(groupAt(group), groupAt(group) + match[group].length);
    const before = bare.slice(0, match.index);
    const after = bare.slice(match.index + match[0].length);
    if (/\)\s+و$/u.test(before) && /^\s+وال/u.test(after)) continue;
    const by = before.match(/(?:و?قال)\s+(ال[^\s:]+):\s*$/u);
    const pair = make(place, placeOf(match.index, match.index + match[0].length), at);
    const byAt = by ? before.length - by[0].length + by[0].indexOf(by[1]) : 0;
    found.push(by ? { ...pair, by: placeOf(byAt, byAt + by[1].length) } : pair);
  }
  return found;
}

export function readPair(stored: StoredPair, text: string): Pair {
  const cut = ([from, to]: Span) => text.slice(from, to);
  return { at: stored.at, word: cut(stored.word), other: cut(stored.other), said: cut(stored.said), quote: cut(stored.quote), ...(stored.by && { by: cut(stored.by) }) };
}

const OPPOSITE = /\((ال[^()\s]{2,12})\)\s+(ضد)\s+(ال[^\s.,،()]+)/gu;
const STOP = '(?=\\s*[.،:]|\\s+(?:وقد|وقيل|والجمع|وجمعه|وكذا|ومنه|يقال|تقول|عن أبي|بفتح|بضم|بكسر|يذكر)(?=[\\s:]|$)|\\s+و?\\(|$)';
const THING = new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+((?:ولد|صوت|مأوى|موضع)\\s+ال[^\\s.,،()]+(?:\\s+[^\\s.,،()]+)*?)${STOP}`, 'gu');


export const bareWord = (word: string) => mukhtarFold(word).replace(/^ال/u, '');

const SAME_SIDE = [
  'حزن ترح شقاوه', 'فرح سرور سعاده سعوده',
  'ضلال غي', 'حسن حسنه محاسن حسني نعمي يسري صلاح اصلاح استصلاح خير طيب معروف عرف فضيله مصلحه زين حق صواب نفع سعد يمن',
  'قبح سياه مساوا سواي باسي عسري شر خبيث فساد افساد استفساد مفسده منكر نكر نقص شين باطل خطا ضر نحس نحوسه شام',
  'موت ميت موتان', 'حياه حي حيوان', 'بغض تباغض معاداه عدو هجر هجران تقاطع تصارم', 'حب تحاب موالاه ولي وصل تواصل',
  'حر حراره حره', 'عبد امه', 'برد بروده', 'صباح اصباح غدو نهار نور', 'مساا امساا رواح ليل ظلمه',
  'معاسره تعاسر معسور حزونه جبل', 'مياسره تياسر ميسور سهوله سهل', 'ايسر ميسره يسره', 'ايمن ميمنه يمنه',
  'ذم هجاا', 'مدح حمد', 'ذل', 'عز', 'بطا', 'سرعه عجله', 'اجل اجله', 'عاجل عاجله', 'ثقل تثقيل', 'خفه تخفيف', 'خشونه', 'لين ملاسه',
  'شك جهل', 'يقين علم', 'كفر كفران', 'حرام تحريم محظور', 'حلال تحليل مباح', 'ادبار استدبار دبر', 'اقبال استقبال قبل',
  'ظاهر علانيه جلي تصريح', 'باطن سر خفي تعريض', 'قرب اقارب', 'بعد اباعد', 'رقيق رقه', 'غليظ خثوره',
  'ذكر تذكير رجل', 'انثي تانيث مراه', 'صغر قله قصير', 'كبر كثره طويل', 'هزال مهزول', 'سمن سمين', 'فرد وتر', 'زوج شفع',
  'صدق تصادق', 'كذب تكاذب', 'اول قدم مقدم', 'اخر حدوث ماخر', 'ريان شبع', 'عطشان جوع', 'منع حبس', 'اعطاا تخليه',
];
const SIDE = new Map(SAME_SIDE.flatMap((side, index) => side.split(' ').map(word => [word, index] as const)));
export const sideOf = (word: string) => SIDE.get(bareWord(word)) ?? bareWord(word);

const NOT_ASKED = new Set(['جبر', 'قدر', 'حقيقه', 'قبل', 'جهل', 'سوقه']);
const left = (pair: Pair) => NOT_ASKED.has(bareWord(pair.word)) || NOT_ASKED.has(bareWord(pair.other));
const SHAPES: [string, RegExp][] = [['است', /^است/u], ['ت', /^ت.{3,}/u], ['م', /^م.{4,}/u], ['ا', /^ا.{4,}/u], ['ي', /^...[يا]$/u]];
const shapeOf = (word: string) => SHAPES.find(([, pattern]) => pattern.test(bareWord(word)))?.[0] ?? '';

export const nameOfPair = (pair: Pair) => `${bareWord(pair.word)}:${bareWord(pair.other)}`;
export const placeOfPair = keptPlace(nameOfPair);

export function oppositeWrong(asked: Pair, pairs: Pair[], question?: string): string[] {
  const own = new Set([sideOf(asked.word), sideOf(asked.other)]);
  const tied = new Set(pairs.filter(pair => own.has(sideOf(pair.word)) || own.has(sideOf(pair.other))).flatMap(pair => [sideOf(pair.word), sideOf(pair.other)]));
  const shape = shapeOf(asked.other);
  const picked: string[] = [];
  const used = new Set(tied);
  for (const pair of question === undefined ? pairs : fixedOrder(pairs, question, placeOfPair)) {
    if (picked.length === WRONG) break;
    const side = sideOf(pair.other);
    if (used.has(side) || left(pair) || shapeOf(pair.other) !== shape) continue;
    used.add(side);
    picked.push(pair.other);
  }
  return picked;
}

function askedOf(pairs: Pair[]): number[] {
  const seen = new Set<string>();
  return pairs.flatMap((pair, index) => {
    const key = `${bareWord(pair.word)}|${bareWord(pair.other)}`;
    if (left(pair) || seen.has(key) || oppositeWrong(pair, pairs).length < WRONG) return [];
    seen.add(key);
    return [index];
  });
}

export type LexiconPools = { opposite: StoredPair[]; oppositeAsked: number[]; thing: StoredPair[]; gloss: StoredPair[]; none: StoredPair[]; plural: StoredPair[]; roots: StoredHead[]; vowel: StoredPair[]; pluralOf: StoredPair[]; definition: StoredPair[] };


export const VOWELS = ['فتح', 'كسر', 'ضم'] as const;
export type Vowel = (typeof VOWELS)[number];
const LETTER_NAMES: Record<string, string> = {
  الباء: 'ب', التاء: 'ت', الثاء: 'ث', الجيم: 'ج', الحاء: 'ح', الخاء: 'خ', الدال: 'د', الذال: 'ذ', الراء: 'ر', الزاي: 'ز', السين: 'س', الشين: 'ش', الصاد: 'ص',
  الضاد: 'ض', الطاء: 'ط', الظاء: 'ظ', العين: 'ع', الغين: 'غ', الفاء: 'ف', القاف: 'ق', الكاف: 'ك', اللام: 'ل', الميم: 'م', النون: 'ن', الهاء: 'ه', الواو: 'و', الياء: 'ي',
};
const V = '(فتح|كسر|ضم)';
const SAID = `(?:بال${V}(?:\\s+وال${V})?|ب${V}\\s+(ال\\S+)(?:\\s+و${V}ها)?)(?:\\s+وال(?:تشديد|مد|قصر))?`;
const MEANING = `(?!(?:أيضا|مثل|جمع|واحد|فيهما|فيه|في|من|أي|وهو|وهي|فهو|فهي|لغة|لغتان|مصدر|مثله|مخففة|مخفف|مشددة|مشدد|ممدود|مقصور)(?=[\\s.,،:]|$))([^.,،:;؛()\\s][^.,،:;؛()]*?)(?=\\s*[;؛]|\\s+(?:قيل|وحكى|وروى|وأنشد|فإذا|وإذا|وبابه(?:ما)?|وأصله|وأصلها\\s+بالفارسية(?=:)|ولا\\s+تقل(?=:)|واحد\\s+وجمع|يستوي\\s+فيه|أيضا\\s+وال[^\\s.]+(?=\\.)|ويقال|والعامة|وربما|وتقول|وفي|وقرئ|وقوله|وبجمعه|ولك|وجمع|وجمعه|من\\s+قولهم|وهو\\s+(?:في|فعليل|فعيل|مولد)|وب(?:سكون|فتح|كسر|ضم)ها)(?=[\\s.,،:]|$)|${STOP.slice(3, -1)})`;
const vowelPattern = () => new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+(${SAID})\\s+${MEANING}`, 'gdu');
const NOTE = /(?:^|\s)(?:و?قال(?:\s|$)|لغة|لغتان|مهموز|كما\s+مر|الهمز|اسم\s+جنس|و?(?:فتح|كسر|ضم)(?:ها|ه)?(?:\s|$)|معروفة?$|مشدد|مخفف|و?ال(?:فتح|كسر|ضم)|و?بال(?:فتح|كسر|ضم|[حخبتثرطظفيه]اء|جيم|دال|ذال|زاي|سين|شين|صاد|ضاد|عين|غين|قاف|كاف|لام|ميم|نون|واو|همز|تشديد|تخفيف|مد|قصر)|و?ب(?:فتح|كسر|ضم)\s)/u;
const ANOTHER = /(?:^|\s)(?:منه|منها)(?:\s|$)|^[^\s]+[^ة\s]ه(?:\s|$)|(?:^|\s)(?!(?:به|بها|فيه|فيها|عليه|عليها|له|لها|عنه|عنها|إليه|إليها)$)\S+[^ة\s]ه(?:ا|م|ما)?$/u;
const HAMZA = /^[أإآءؤئ]/u;
const LONGEST = 8;

const SPELLING_ROOM = 3;
const PREFIX = /^(?:وال|بال|كال|فال|لل|ال|و)/u;
const spellings = (root: string) => [...new Set([root, root.replace(/(.)\1$/u, '$1')])];
export const spellsRoot = (meaning: string, root: string) =>
  meaning.split(/\s+/u).map(mukhtarFold).flatMap(word => [word, word.replace(PREFIX, '')]).some(word => spellings(root).some(each => word.length <= each.length + SPELLING_ROOM && spelledIn(each, word)));

const NOT_A_DEFINITION = /^(?:اسم ذلك|الأواني منسوبات إليه|الأمة كأنهما|الموضع والمفعول|المطلقة لا تكون|الأسود الفجر|الأمواج ضرب)(?:\s|$)/u;

const NOT_A_SENSE = /^(?:الاسم|المصدر|الفعل|فعلك|كالرضاع|فارسي معرب)$/u;

const opensClause = (bare: string, at: number) => {
  const lead = bare.slice(0, at).replace(/\s+$/u, '');
  return !lead || /[.،:؛]$/u.test(lead) || (/(?:^|\s)و$/u.test(lead) && !/\)\s*و$/u.test(lead));
};
const plainWord = (printed: string) => !isGenitive(printed) && !isAccusative(printed);

const plainMeaning = (meaning: string, own: string, after: string, root: string) =>
  !spellsRoot(meaning, root) && meaning.split(/\s+/u).length <= LONGEST && !/(?:^|\s)(?:الذي|التي|الذين|من|في|على|عن|إلى|قولهم|قولك|تعالى|ولا|لا|أو|ما|إذا|كما|مثل|وهو|وهي|أي|قيل|قالوا|حتى|أيضا)$/u.test(meaning) && !/^و/u.test(meaning) && !/^\s+و?\(/u.test(after) && !meaning.includes(own) && !NOTE.test(meaning) && !ANOTHER.test(meaning);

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


export const meaningOf = (pair: Pair) => unended(pair.other);

export const PLURALS = '\\((ال[^()\\s]{2,12})\\)([^().]{0,90}?)\\s+(و?جمع(?:ه|ها)|والجمع)\\s+(\\((?!ال)[^()\\s]+\\)(?:\\s+(?:و|أو)\\s*\\((?!ال)[^()\\s]+\\))*|\\(ال[^()\\s]+\\)(?:\\s+(?:و|أو)\\s*\\(ال[^()\\s]+\\))*)';

export type StoredHead = [at: number, letters: string];
export const spelledIn = (root: string, surface: string) => {
  let at = 0;
  for (const letter of surface) if (letter === root[at]) at++;
  return at === root.length;
};

export function scanLexicon(entries: Entry[]): LexiconPools {
  const every = (pattern: RegExp, make: Make) => entries.flatMap((entry, at) => scan(entry, at, pattern, make));
  const unstore = (stored: StoredPair) => readPair(stored, entries[stored.at].raw);
  function basic(): Omit<LexiconPools, 'gloss' | 'none' | 'plural' | 'roots' | 'vowel' | 'pluralOf' | 'definition'> {
    const opposite = every(OPPOSITE, (place, quote, at) => ({ at, word: place(1), other: place(3), said: place(2), quote }));
    return {
      opposite,
      oppositeAsked: askedOf(opposite.map(unstore)),
      thing: every(THING, (place, quote, at) => ({ at, word: place(1), other: place(1), said: place(2), quote })),
    };
  }


  function vowelScan(): StoredPair[] {
    return entries.flatMap((entry, at) => {
      const text = entry.raw;
      const { bare, place } = markless(text);
      return [...bare.matchAll(vowelPattern())].flatMap(match => {
        const [word, said, meaning] = [match[1], match[2], match[8]];
        const own = word.slice(2);
        const named = match[5] && match[6];
        const after = bare.slice(match.index + match[0].length);
        if (HAMZA.test(own) || NOT_A_SENSE.test(meaning) || !opensClause(bare, match.index) || !plainMeaning(meaning, own, after, mukhtarFold(entry.heading))) return [];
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

  const WORD = '[^\\s.,،()]+';
  const VOWELLED = `(?:(?:بال(?:فتح|كسر|ضم)|ب(?:فتح|كسر|ضم)\\s+ال${WORD}(?:\\s+(?:وال${WORD}|و(?:فتحها|كسرها|ضمها)))?|بوزن\\s+${WORD})\\s+)?`;
  const GLOSS = new RegExp(`(?<!قد\\s+)\\((ال[^()\\s]{2,12})\\)\\s+${VOWELLED}(ال${WORD})${STOP.replace('و?\\(', 'و\\(')}`, 'gu');

  const NOT_MEANING = new Set(['اسم', 'مصدر', 'جمع', 'واحده', 'واحد', 'مثله', 'لغه', 'معروف', 'ذي', 'تي', 'الف', 'باا', 'تاا', 'ثاا', 'جيم', 'حاا', 'خاا', 'دال', 'ذال', 'راا', 'زاي', 'زاا', 'سين', 'شين', 'صاد', 'ضاد', 'طاا', 'ظاا', 'عين', 'غين', 'فاا', 'قاف', 'كاف', 'لام', 'ميم', 'نون', 'هاا', 'واو', 'ياا', 'همزه']);



  const tells = (pair: Pair) => spelledIn(mukhtarFold(entries[pair.at].heading), bareWord(pair.other));

  function glossScan(): StoredPair[] {
    const seen = new Set<string>();
    return every(GLOSS, (place, quote, at) => ({ at, word: place(1), other: place(2), said: place(2), quote })).filter(stored => {
      const pair = unstore(stored);
      const key = `${bareWord(pair.word)}|${meaningOf(pair)}`;
      if (isGenitive(pair.word) || NOT_MEANING.has(bareWord(pair.other)) || bareWord(pair.word) === bareWord(pair.other) || tells(pair) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  const NONE = /\(([^()\s]{2,12})\)([^.()]*?)لا واحد (?:لها|له) من (?:لفظها|لفظه)/gu;
  const SINGULAR_WORD = '[^\\s.,،()]+';
  const SINGULAR_SAID = `(?:(?:أيضا|بالفتح|بالكسر|بالضم|بفتحتين|بضمتين|ب(?:فتح|كسر|ضم)\\s+ال${SINGULAR_WORD}(?:\\s+(?:وال${SINGULAR_WORD}|و(?:فتحها|كسرها|ضمها|سكونها)))?|بوزن\\s+${SINGULAR_WORD})\\s+)*`;
  const PLURAL = new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+${SINGULAR_SAID}(جمع\\s+(?!لا\\s|ال|مقلوب)${SINGULAR_WORD})`, 'gu');

  function found(pattern: RegExp, keep: (match: RegExpMatchArray) => boolean): StoredPair[] {
    return entries.flatMap((entry, at) => {
      const { bare, place } = markless(entry.raw);
      return [...bare.matchAll(pattern)].filter(keep).map(match => {
        const by = bare.slice(0, match.index).match(/قال\s+(ال[^\s:]+):\s*$/u);
        const wordAt = match.index + 1;
        const saidAt = match.index + match[0].lastIndexOf(match[2]);
        const said = place(saidAt, saidAt + match[2].length);
        const pair: StoredPair = { at, word: place(wordAt, wordAt + match[1].length), other: said, said, quote: place(match.index, match.index + match[0].length) };
        const byAt = by ? match.index - by[0].length + by[0].indexOf(by[1]) : 0;
        return by ? { ...pair, by: place(byAt, byAt + by[1].length) } : pair;
      });
    });
  }

  function singularScan(): { none: StoredPair[]; plural: StoredPair[] } {
    const none = found(NONE, match => !/التي|قيل/u.test(match[2]));
    const noneWords = new Set(none.map(stored => bareWord(unstore(stored).word)));
    const plural = found(PLURAL, () => true).filter(stored => {
      const pair = unstore(stored);
      const singular = bareWord(pair.said.split(/\s+/u)[1]);
      return spelledIn(mukhtarFold(entries[pair.at].heading), singular) && singular !== bareWord(pair.word) && !noneWords.has(bareWord(pair.word));
    });
    return { none, plural };
  }

  const SAID = '(?:(?:بال(?:فتح|كسر|ضم)|بفتحتين|بضمتين|بكسرتين|ب(?:فتح|كسر|ضم|سكون)\\s+ال\\S+|بالتحريك|بالتشديد|بوزن\\s+\\S+)(?:\\s+(?:و(?:فتح|كسر|ضم|سكون)ها|وال(?:تشديد|مد|قصر|فتح|كسر|ضم)))?\\s+)?';
  const DEFINED = () => new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+${SAID}${MEANING}`, 'gdu');
  const SHORTEST = 2;
  const OPENS = /^(?:ال\S+|ما|ضرب|نبت|شجر|شجرة|شيء|طائر|دابة|دويبة|حب|جنس|قوم|اسم|عرق|داء|دواء|ثوب|جلد|حجر|ريح|نهر|ماء|لحم|عظم|حبل|طعام|موضع)\s/u;
  function definitionScan(): StoredPair[] {
    return entries.flatMap((entry, at) => {
      const text = entry.raw;
      const { bare, place } = markless(text);
      return [...bare.matchAll(DEFINED())].flatMap(match => {
        const [word, meaning] = [match[1], match[2]];
        const after = bare.slice(match.index + match[0].length);
        if (meaning.split(/\s+/u).length < SHORTEST || !OPENS.test(meaning) || NOT_A_DEFINITION.test(meaning) || /^(?:ضد|خلاف|ولد|صوت|مأوى|موضع|بمعنى)\s|^(?:الذي|التي)\s+في\s/u.test(meaning) || !opensClause(bare, match.index) || !plainMeaning(meaning, word.slice(2), after, mukhtarFold(entry.heading))) return [];
        const span = (group: number) => place(...(match.indices![group] as [number, number]));
        if (!plainWord(text.slice(...span(1)))) return [];
        return [{ at, word: span(1), said: span(2), other: span(2), quote: place(match.index, match.index + match[0].length) }];
      });
    });
  }


  function pluralScan(): StoredPair[] {
    return entries.flatMap((entry, at) => {
      const text = entry.raw;
      const root = mukhtarFold(entry.heading);
      const { bare, place } = markless(text);
      return [...bare.matchAll(new RegExp(PLURALS, 'dgu'))].flatMap(match => {
        if (!root || /جمع|واحد|تأنيث|فإن|أردت/u.test(match[2]) || !opensClause(bare, match.index)) return [];
        const plurals = [...match[4].matchAll(/\(([^()]+)\)/gu)].map(each => each[1]);
        const listAt = (match.indices![4] as [number, number])[0] + 1;
        const printed = [...match[4].matchAll(/\(([^()]+)\)/gu)].map(each => text.slice(...place(each.index + listAt, each.index + listAt + each[1].length)));
        if (!plainWord(text.slice(...place(...(match.indices![1] as [number, number])))) || printed.some(isGenitive) || ![match[1], ...plurals].every(word => spelledIn(root, mukhtarFold(word))) || plurals.some(plural => bareWord(plural) === bareWord(match[1]))) return [];
        const span = (group: number) => place(...(match.indices![group] as [number, number]));
        return [{ at, word: span(1), said: span(3), other: span(4), quote: place(match.index, match.index + match[0].length) }];
      });
    });
  }

  const roots = entries.flatMap(({heading,raw}, at) => {
    const text = headingOf(heading,raw);
    return text ? [[at, rootLetters(text)] as StoredHead] : [];
  });
  return { ...basic(), gloss: glossScan(), ...singularScan(), roots, vowel: vowelScan(), pluralOf: pluralScan(), definition: definitionScan() };
}
