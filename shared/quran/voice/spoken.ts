export type Vowel = 'َ' | 'ُ' | 'ِ';
export type Sound = { letter: string; word: number; soft: boolean; vowel: Vowel | null; vowelWord: number };

const LETTER = /[ء-يٱ]/;
const HAMZAS = /[أإؤئءآ]/;
const VOWEL_LETTERS = /[اىوي]/;
const NASALS = /[نم]/;
const VOICED = /[ً-ْٖٗٞۡ]/;
const TANWEEN = /[ً-ٍٖٗٞ]/;
const SHORT_VOWEL = /[َ-ِ]/;
const VOWEL_OF: Record<string, Vowel> = { 'َ': 'َ', 'ً': 'َ', 'ٗ': 'َ', 'ُ': 'ُ', 'ٌ': 'ُ', 'ٞ': 'ُ', 'ِ': 'ِ', 'ٍ': 'ِ', 'ٖ': 'ِ' };
const SILENT = /[\u0652\u06DF\u06E0]/;
const TATWEEL = '\u0640';
const HAMZA_ABOVE = '\u0654';
const IQLAB = /[ۭۢ]/;
const LETTER_NAMES: Record<string, string> = { 'ا': 'ءلف', 'ل': 'لم', 'م': 'م', 'ن': 'ن', 'ص': 'صد', 'ك': 'كف', 'ه': 'ه', 'ي': 'ي', 'ع': 'عين', 'ط': 'ط', 'س': 'سن', 'ح': 'ح', 'ق': 'قف', 'ر': 'ر' };
const SMALL_NOON = 'ۨ';
const ALIF_WASL = 'ٱ';
const TA_MARBUTA = 'ة';

function marksAfter(word: string, at: number): string {
  let end = at + 1;
  while (end < word.length && !LETTER.test(word[end])) end++;
  return word.slice(at + 1, end);
}

const vowelIn = (marks: string): Vowel | null => VOWEL_OF[[...marks].find(mark => mark in VOWEL_OF) ?? ''] ?? null;

function merged<T extends { letter: string; vowel: Vowel | null }>(sounds: T[], join: (last: T, sound: T) => void = () => {}): T[] {
  const kept: T[] = [];
  const unsure = new Set<T>();
  for (const sound of sounds) {
    const last = kept.at(-1);
    if (last?.letter !== sound.letter) { kept.push({ ...sound }); continue; }
    if (last.vowel && last.vowel !== sound.vowel) unsure.add(last);
    join(last, sound);
    last.vowel = unsure.has(last) ? null : sound.vowel;
  }
  return kept;
}

function wordSounds(word: string, index: number): Sound[] {
  if (!VOICED.test(word)) return [...word].flatMap(letter => [...(LETTER_NAMES[letter] ?? '')]).map(letter => ({ letter, word: index, soft: false, vowel: null, vowelWord: index }));
  const sounds: Sound[] = [];
  const add = (letter: string, soft = false, vowel: Vowel | null = null) => sounds.push({ letter, word: index, soft, vowel, vowelWord: index });
  for (let at = 0; at < word.length; at++) {
    const letter = word[at];
    if (letter === SMALL_NOON) add('ن');
    if (!LETTER.test(letter)) continue;
    const marks = marksAfter(word, at);
    const iqlab = IQLAB.test(marks);
    const tanween = TANWEEN.test(marks) || (iqlab && SHORT_VOWEL.test(marks));
    const voiced = VOICED.test(marks) || tanween;
    if (letter === ALIF_WASL || SILENT.test(marks)) continue;
    if (!voiced && (VOWEL_LETTERS.test(letter) || letter === 'ل')) continue;
    const vowel = vowelIn(marks);
    if (letter === TATWEEL && !marks.includes(HAMZA_ABOVE)) continue;
    if (HAMZAS.test(letter) || letter === TATWEEL) add('ء', false, vowel);
    else if (letter === TA_MARBUTA) add('ت', true, vowel);
    else if (iqlab && !tanween) add('م');
    else add(letter, !voiced && NASALS.test(letter), vowel);
    if (tanween) add(iqlab ? 'م' : 'ن', true);
  }
  return sounds;
}

export function expectedSounds(words: readonly string[]): Sound[] {
  const written = words.flatMap(wordSounds);
  const joins = ({ letter, soft, word }: Sound, next?: Sound) => letter === 'ن' && soft && next?.letter === 'م' && next.word !== word;
  return merged(written.filter((sound, at) => !joins(sound, written[at + 1])), (last, sound) => { last.vowelWord = sound.word; });
}

const HEARD_AS: Record<string, string> = { 'ں': 'ن', '۾': 'م' };
const HEARD_LETTER = /[ء-نه-ي]/;

export type HeardSound = { letter: string; at: number; vowel: Vowel | null; vowelAt: number };

export function heardSounds(heard: string): HeardSound[] {
  const signs = [...heard];
  return merged(signs.flatMap((ch, at) => {
    const letter = HEARD_AS[ch] ?? ch;
    return HEARD_LETTER.test(letter) && letter !== 'ا' ? [{ letter, at, vowel: VOWEL_OF[signs[at + 1]] ?? null, vowelAt: at + 1 }] : [];
  }), (last, sound) => { last.vowelAt = sound.vowelAt; });
}
