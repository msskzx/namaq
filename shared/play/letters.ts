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

export function letterRound(random: Random): LetterStep[] {
  const picked = new Set(shuffle(LETTERS, random).slice(0, IN_A_ROUND));
  const group = LETTERS.filter(letter => picked.has(letter));
  return [
    ...group.map((letter): LetterStep => ({ kind: 'trace', letter })),
    ...shuffle(group, random).map((letter): LetterStep => ({
      kind: 'find', letter, other: shuffle(group.filter(other => other.id !== letter.id && other.id !== letter.likes), random)[0], onTop: random() < 0.5,
    })),
  ];
}

const REACH = 62;
const AHEAD = 5;

export function traced(points: readonly number[][], at: number, x: number, y: number) {
  'worklet';
  let now = at;
  for (let i = at; i <= Math.min(points.length - 1, now + AHEAD); i++) if (Math.hypot(points[i][0] - x, points[i][1] - y) < REACH) now = i;
  return now;
}

export const LETTER_SAYS = {
  start: 'امْشِ بِإِصْبَعِكَ عَلَى الحَرْف',
  rest: ({ id }: Letter) => id === 'أ' ? 'المِسِ الهَمْزَة' : shapeOf(id).dots.length === 1 && id !== 'ق' ? 'المِسِ النُّقْطَة' : 'المِسِ النُّقَط',
  told: ({ name, sound, word }: Letter) => `${name}. ${sound}. ${word}`,
  find: ({ the }: Letter) => `أَيْنَ ${the}؟`,
  missed: (touched: Letter, asked: Letter) => `هَذِهِ ${touched.name}. أَيْنَ ${asked.the}؟`,
  end: 'انْتَهَتِ اللُّعْبَة',
};
