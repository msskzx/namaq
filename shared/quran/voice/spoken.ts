export type Sound = { letter: string; word: number; soft: boolean };

const LETTER = /[ء-يٱ]/;
const HAMZAS = /[أإؤئءآ]/;
const VOWEL_LETTERS = /[اىوي]/;
const NASALS = /[نم]/;
const VOICED = /[ً-ْٖٗٞۡ]/;
const TANWEEN = /[ً-ٍٖٗٞ]/;
const SHORT_VOWEL = /[َ-ِ]/;
const SILENT = /[۟۠]/;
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

function wordSounds(word: string, index: number): Sound[] {
  if (!VOICED.test(word)) return [...word].flatMap(letter => [...(LETTER_NAMES[letter] ?? '')]).map(letter => ({ letter, word: index, soft: false }));
  const sounds: Sound[] = [];
  const add = (letter: string, soft = false) => sounds.push({ letter, word: index, soft });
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
    if (HAMZAS.test(letter)) add('ء');
    else if (letter === TA_MARBUTA) add('ت', true);
    else if (iqlab && !tanween) add('م');
    else add(letter, !voiced && NASALS.test(letter));
    if (tanween) add(iqlab ? 'م' : 'ن', true);
  }
  return sounds;
}

export function expectedSounds(words: readonly string[]): Sound[] {
  const sounds = words.flatMap(wordSounds);
  return sounds.filter((sound, at) => at === 0 || sound.letter !== sounds[at - 1].letter);
}

const HEARD_AS: Record<string, string> = { 'ں': 'ن', '۾': 'م' };
const HEARD_LETTER = /[ء-نه-ي]/;

export type HeardSound = { letter: string; at: number };

export function heardSounds(heard: string): HeardSound[] {
  const letters = [...heard].flatMap((ch, at) => {
    const letter = HEARD_AS[ch] ?? ch;
    return HEARD_LETTER.test(letter) && letter !== 'ا' ? [{ letter, at }] : [];
  });
  return letters.filter((sound, index) => sound.letter !== letters[index - 1]?.letter);
}
