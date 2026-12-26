import { shuffle, type Random } from '../quiz/random';
import shapes from './letterShapes.json';

export type LetterId = 'أ' | 'ب' | 'م' | 'ن' | 'ق' | 'ش';
export type Letter = { id: LetterId; name: string; the: string; sound: string; word: string; ayah: string; likes?: LetterId };
export type LetterShape = { body: string; dots: { outline: string; x: number; y: number }[]; stroke: string; width: number; length: number; points: number[][] };

export const LETTERS: readonly Letter[] = [
  { id: 'أ', name: 'أَلِف', the: 'الأَلِف', sound: 'أَ', word: 'أَرْض', ayah: '36:33' },
  { id: 'ب', name: 'بَاء', the: 'البَاء', sound: 'بَ', word: 'بَحْر', ayah: '55:24', likes: 'ن' },
  { id: 'م', name: 'مِيم', the: 'المِيم', sound: 'مَ', word: 'مَطَر', ayah: '4:102' },
  { id: 'ن', name: 'نُون', the: 'النُّون', sound: 'نَ', word: 'نَخْلَة', ayah: '19:23', likes: 'ب' },
  { id: 'ق', name: 'قَاف', the: 'القَاف', sound: 'قَ', word: 'قَمَر', ayah: '36:40' },
  { id: 'ش', name: 'شِين', the: 'الشِّين', sound: 'شَ', word: 'شَمْس', ayah: '36:40' },
];

export const shapeOf = (id: LetterId) => (shapes as Record<LetterId, LetterShape>)[id];

export type LetterStep = { kind: 'trace'; letter: Letter } | { kind: 'find'; letter: Letter; other: Letter; onTop: boolean };

const IN_A_ROUND = 3;

export function lettersToFill(random: Random): Letter[] {
  const picked = new Set(shuffle(LETTERS, random).slice(0, IN_A_ROUND));
  return LETTERS.filter(letter => picked.has(letter));
}

export function lettersToFind(filled: readonly Letter[], random: Random): LetterStep[] {
  return shuffle(filled, random).flatMap((letter): LetterStep[] => {
    const others = shuffle(filled.filter(other => other.id !== letter.id && other.id !== letter.likes), random);
    return others.length ? [{ kind: 'find', letter, other: others[0], onTop: random() < 0.5 }] : [];
  });
}

export type Trace = { at: number; owed: number; x: number; y: number };

export const UNTRACED: Trace = { at: 0, owed: 0, x: 0, y: 0 };

const REACH = 62;
const APART = 9;
const LEAD = 1.4;
const MOST = 10;

export function touched(trace: Trace, x: number, y: number): Trace {
  'worklet';
  return { at: trace.at, owed: 0, x, y };
}

export function moved(points: readonly number[][], trace: Trace, x: number, y: number): Trace {
  'worklet';
  const owed = Math.min(MOST, trace.owed + LEAD * Math.hypot(x - trace.x, y - trace.y) / APART);
  let at = trace.at;
  for (let i = trace.at + 1; i <= Math.min(points.length - 1, trace.at + Math.floor(owed)); i++) if (Math.hypot(points[i][0] - x, points[i][1] - y) < REACH) at = i;
  return { at, owed: owed - (at - trace.at), x, y };
}

export const LETTER_SAYS = {
  start: 'امْشِ بِإِصْبَعِكَ عَلَى الحَرْف',
  rest: ({ id }: Letter) => id === 'أ' ? 'المِسِ الهَمْزَة' : shapeOf(id).dots.length === 1 && id !== 'ق' ? 'المِسِ النُّقْطَة' : 'المِسِ النُّقَط',
  told: ({ name, sound, word }: Letter) => `${name}. ${sound}. ${word}`,
  find: ({ the }: Letter) => `أَيْنَ ${the}؟`,
  missed: (touched: Letter, asked: Letter) => `هَذِهِ ${touched.name}. أَيْنَ ${asked.the}؟`,
  end: 'انْتَهَتِ اللُّعْبَة',
};
