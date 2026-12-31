import { passage, type Passage } from '../bookText';
import { bareHadith } from '../hadith';
import { caliphReading } from '../hadith/sceneReadings';
import type { Caliph, CaliphPage, CaliphTextKey, Cue } from './caliphs';

export type CaliphWord = { words: Passage; at: number; nth: number; lit: boolean };
export type CaliphChunk = { from: number; to: number; words: CaliphWord[] };
export type CaliphSheet = { page: CaliphPage; start: number; end: number; isnad?: Passage; chunks: CaliphChunk[]; cue: Record<string, number> };
export type CaliphTimeline = { names: { prophet: number; meets: number }; sheets: CaliphSheet[]; end: number; rests: number[]; seconds: number[] };

const PAUSE = /[،:.؟!؛]["»]?$/;
const FEWEST = 3;
export const CHUNK_MOST = 26;
const READ_WORD = 0.33;
const READ_BREATH = 0.35;
const SECONDS = { opening: 2.4, name: 0.8, prophet: 1.6, meets: 2.6, title: 2.4, rest: 0.9 } as const;

const plain = (word: string) => bareHadith(word).replace(/[،:.؟!؛"»«]+/g, '');
const sameWords = (words: readonly string[], sought: string, nth = 1) => {
  const want = sought.split(/\s/).map(plain);
  const have = words.map(plain);
  let seen = 0;
  return have.findIndex((_, i) => want.every((word, k) => have[i + k] === word) && ++seen === nth);
};

const cueAt = (words: readonly string[], cue: Cue) => {
  const [sought, nth] = typeof cue === 'string' ? [cue, 1] as const : cue;
  const at = sameWords(words, sought, nth);
  if (at < 0) throw new Error(`«${sought}» is not in the text of its page`);
  return at;
};

function phrases(words: readonly string[], cues: ReadonlySet<number>): number[][] {
  const found: number[][] = [];
  let open: number[] = [];
  const close = () => { if (open.length) found.push(open); open = []; };
  words.forEach((word, i) => {
    if (cues.has(i)) close();
    open.push(i);
    if (PAUSE.test(word) && open.length >= FEWEST) close();
  });
  if (open.length && open.length < FEWEST && found.length && !cues.has(open[0])) found[found.length - 1].push(...open);
  else close();
  return found;
}

function chunked(runs: readonly number[][], total: number): number[][][] {
  const count = Math.ceil(total / CHUNK_MOST);
  const chunks: number[][][] = [[]];
  let before = 0;
  for (const run of runs) {
    const goal = (total * chunks.length) / count;
    const last = chunks[chunks.length - 1];
    if (last.length && before + run.length / 2 > goal) chunks.push([run]);
    else last.push(run);
    before += run.length;
  }
  return chunks;
}

export const caliphIsnad = (key: CaliphTextKey): Passage | undefined => {
  const { book, n, isnad } = caliphReading(key);
  return isnad === undefined ? undefined : passage(book, n, isnad);
};

export const caliphSaying = (key: CaliphTextKey): Passage => {
  const { book, n, text } = caliphReading(key);
  const at = text.indexOf('«');
  if (at < 0) throw new Error(`no saying opens in the report «${key}»`);
  return passage(book, n, text.slice(at), true);
};

function sheetOf(page: CaliphPage, start: number, seconds: number[]): CaliphSheet {
  const { book, n, text } = caliphReading(page.text);
  const words = text.split(/ +/);
  const cues = Object.entries(page.cues).map(([name, cue]) => [name, cueAt(words, cue)] as const);
  const lit = page.ayah ? -1 : sameWords(words, page.title);
  const titled = page.title.split(/\s/).length;
  const cue: Record<string, number> = {};
  let step = start;
  seconds[start] = SECONDS.title;
  const chunks = chunked(phrases(words, new Set(cues.map(([, at]) => at))), words.length).map((runs): CaliphChunk => {
    const from = step + 1;
    const shown = runs.flatMap(run => {
      step++;
      seconds[step] = run.length * READ_WORD + READ_BREATH;
      for (const [name, at] of cues) if (at === run[0]) cue[name] = step;
      return run.map((i, nth) => ({ words: passage(book, n, words[i], true), at: step, nth, lit: lit >= 0 && i >= lit && i < lit + titled }));
    });
    seconds[step] += SECONDS.rest;
    return { from, to: step, words: shown };
  });
  return { page, start, end: step, isnad: caliphIsnad(page.text), chunks, cue };
}

export function caliphTimeline(caliph: Caliph): CaliphTimeline {
  const prophet = caliph.nasab.length - 1;
  const meets = prophet + 1;
  const seconds: number[] = [SECONDS.opening, ...Array.from({ length: prophet - 1 }, () => SECONDS.name), SECONDS.prophet, SECONDS.meets];
  const sheets: CaliphSheet[] = [];
  let end = meets;
  for (const page of caliph.pages) {
    sheets.push(sheetOf(page, end + 1, seconds));
    end = sheets[sheets.length - 1].end;
  }
  return { names: { prophet, meets }, sheets, end, rests: [meets, ...sheets.flatMap(sheet => [sheet.start, ...sheet.chunks.map(chunk => chunk.to)])], seconds };
}
