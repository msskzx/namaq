import { expectedSounds, heardSounds, type HeardSound, type Sound, type Vowel } from './spoken';

export type WordHeard = 'right' | 'wrong' | 'skipped' | 'pending' | 'ahead';

const SKIP_OPEN = 1;
const SKIP_WORD = 0.8;
const SKIP_ON = 0.25;
const SOFT_SKIP = 0.2;
const EXTRA_OPEN = 1;
const EXTRA_ON = 0.5;
const LOOSE_MATCH = 0.3;
const SPARE_HAMZA = 0.2;
const SAID_SHARE = 0.5;
const STRAY_SOUNDS = 3;
const LOOSE: Record<string, string> = { 'ت': 'ه', 'ن': 'م', 'م': 'ن' };

const matchCost = (want: Sound, got: string) =>
  want.letter === got ? 0 : (want.soft || want.letter === 'ن' || want.letter === 'م') && LOOSE[want.letter] === got ? LOOSE_MATCH : 1;
const skipCost = (want: Sound, open: boolean, wordStart: boolean) => (want.soft ? SOFT_SKIP : !open ? SKIP_ON : wordStart ? SKIP_WORD : SKIP_OPEN);
const extraCost = (got: string, open: boolean) => (got === 'ء' ? SPARE_HAMZA : open ? EXTRA_OPEN : EXTRA_ON);

const MATCH = 0;
const SKIP = 1;
const EXTRA = 2;
type State = typeof MATCH | typeof SKIP | typeof EXTRA;

function align(want: Sound[], heard: HeardSound[]): { matched: boolean[]; pair: number[]; extras: number[]; end: number; lastHeard: number[]; cost: number } {
  const got = heard.map(sound => sound.letter);
  const rows = got.length + 1;
  const cols = want.length + 1;
  const cost = [MATCH, SKIP, EXTRA].map(() => Array.from({ length: rows }, () => new Float64Array(cols).fill(Infinity)));
  const from = [MATCH, SKIP, EXTRA].map(() => Array.from({ length: rows }, () => new Uint8Array(cols)));
  cost[MATCH][0][0] = 0;
  const best = (i: number, j: number, step: (state: State) => number): [number, State] => {
    let found: [number, State] = [Infinity, MATCH];
    for (const state of [MATCH, SKIP, EXTRA] as State[]) {
      const value = cost[state][i][j] + step(state);
      if (value < found[0]) found = [value, state];
    }
    return found;
  };
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (i > 0 && j > 0) [cost[MATCH][i][j], from[MATCH][i][j]] = best(i - 1, j - 1, () => matchCost(want[j - 1], got[i - 1]));
      if (j > 0) [cost[SKIP][i][j], from[SKIP][i][j]] = best(i, j - 1, state => skipCost(want[j - 1], state !== SKIP, j === 1 || want[j - 2].word !== want[j - 1].word));
      if (i > 0) [cost[EXTRA][i][j], from[EXTRA][i][j]] = best(i - 1, j, state => extraCost(got[i - 1], state !== EXTRA));
    }
  }
  const last = (j: number) => Math.min(cost[MATCH][rows - 1][j], cost[SKIP][rows - 1][j], cost[EXTRA][rows - 1][j]);
  let end = 0;
  for (let j = 1; j < cols; j++) if (last(j) <= last(end)) end = j;
  const matched = new Array<boolean>(want.length).fill(false);
  const extras = new Array<number>(cols).fill(0);
  const lastHeard = new Array<number>(want.length).fill(-1);
  const pair = new Array<number>(want.length).fill(-1);
  let state = best(rows - 1, end, () => 0)[1];
  for (let i = rows - 1, j = end; i > 0 || j > 0;) {
    const previous = from[state][i][j] as State;
    if (state === MATCH) {
      matched[j - 1] = matchCost(want[j - 1], got[i - 1]) < 1;
      lastHeard[j - 1] = heard[i - 1].at;
      if (want[j - 1].letter === got[i - 1]) pair[j - 1] = i - 1;
    }
    if (state === EXTRA) extras[j]++;
    if (state !== EXTRA) j--;
    if (state !== SKIP) i--;
    state = previous;
  }
  return { matched, pair, extras, end, lastHeard, cost: last(end) };
}

export type VowelSlip = { at: number; said: Vowel; want: Vowel };
export type Followed = { heard: WordHeard; until: number; slips: VowelSlip[] };
const EITHER_VOWEL = /^ضَعۡف/;

function follow(words: readonly string[], heard: string, finished: boolean): { followed: Followed[]; cost: number } {
  const want = expectedSounds(words);
  const sounds = heardSounds(heard);
  const { matched, pair, extras, end, lastHeard, cost } = align(want, sounds);
  const reached = end === 0 ? -1 : want[end - 1].word;
  const strayed = extras[end] >= STRAY_SOUNDS && end < want.length ? want[end].word : null;
  const verdict = (word: number): WordHeard => {
    if (word === strayed && word !== reached) return 'wrong';
    if (word > reached) return 'ahead';
    if (word === reached && !finished) return 'pending';
    const sounds = want.flatMap((sound, at) => (sound.word === word && !sound.soft ? [matched[at]] : []));
    if (!sounds.length) return 'right';
    const said = sounds.filter(Boolean).length;
    const span = want.flatMap((sound, at) => (sound.word === word ? [at, at + 1] : []));
    const spoken = extras.slice(Math.min(...span), Math.max(...span) + 1).some(Boolean);
    const broken = extras.slice(Math.min(...span), Math.max(...span)).reduce((sum, count) => sum + count, 0) >= STRAY_SOUNDS;
    if (said === 0) return spoken ? 'wrong' : 'skipped';
    return !broken && said / sounds.length >= SAID_SHARE ? 'right' : 'wrong';
  };
  const slipsIn = (word: number): VowelSlip[] => (EITHER_VOWEL.test(words[word]) ? [] : want.flatMap((sound, at) => {
    const said = sound.vowelWord === word ? sounds[pair[at]] : undefined;
    return said?.vowel && sound.vowel && said.vowel !== sound.vowel ? [{ at: said.vowelAt, said: said.vowel, want: sound.vowel }] : [];
  }));
  const followed = words.map((_, word) => ({
    slips: slipsIn(word),
    heard: verdict(word),
    until: word === strayed ? heard.length - 1 : Math.max(-1, ...want.flatMap((sound, at) => (sound.word === word ? [lastHeard[at]] : []))),
  }));
  return { followed, cost };
}

export const followRecitation = (words: readonly string[], heard: string, finished: boolean): Followed[] => follow(words, heard, finished).followed;

export function followOpening(leads: readonly (readonly string[])[], words: readonly string[], heard: string, finished: boolean): Followed[] {
  let best = follow(words, heard, finished);
  for (const lead of leads) {
    const { followed, cost } = follow([...lead, ...words], heard, finished);
    if (cost < best.cost) best = { followed: followed.slice(lead.length), cost };
  }
  return best.followed;
}
