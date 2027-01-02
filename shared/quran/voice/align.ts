import type { HeardSound, Sound } from './spoken';

const SKIP_OPEN = 1;
const SKIP_WORD = 0.8;
const SKIP_ON = 0.25;
const SOFT_SKIP = 0.2;
const EXTRA_OPEN = 1;
const EXTRA_ON = 0.5;
const LOOSE_MATCH = 0.3;
const SPARE_HAMZA = 0.2;
const GO_BACK = 1.5;
export const LEAP = 7;
const LEAP_TO_AYAH = 4;
const LEAP_ON = 0.005;
const SKIP_SPARE = 0.1;
const LEAST_DOUBT = 0.1;
const CERTAIN = 5;
const LOOSE: Record<string, string> = { 'ت': 'ه', 'ن': 'م', 'م': 'ن' };

export type Doubt = (at: number, letter: string) => number;
export type Visit = { word: number; sounds: { at: number; heard: number; matched: boolean }[]; before: number; inside: number; after: number; until: number; returns: boolean };
export type Path = { visits: Visit[]; end: number; trailing: number; cost: number };

const matchCost = (want: Sound, got: HeardSound, doubt: Doubt) =>
  want.letter === got.letter ? 0
    : (want.soft || want.letter === 'ن' || want.letter === 'م') && LOOSE[want.letter] === got.letter ? LOOSE_MATCH
      : Math.min(1, LEAST_DOUBT + (1 - LEAST_DOUBT) * doubt(got.at, want.letter) / CERTAIN);
const skipCost = (want: Sound, open: boolean, wordStart: boolean) => (want.soft ? SOFT_SKIP : !open ? SKIP_ON : wordStart ? SKIP_WORD : SKIP_OPEN);
const extraCost = (got: string, open: boolean) => (got === 'ء' ? SPARE_HAMZA : open ? EXTRA_OPEN : EXTRA_ON);

const MATCH = 0;
const SKIP = 1;
const EXTRA = 2;
const RETURN = 3;
const LEAPT = 4;
const NEVER = -1;

// see docs/quality/voice-following.md
export function align(want: Sound[], heard: HeardSound[], { doubt, from, known, spare, opens, leaps, freeAfter }: { doubt: Doubt; from: number; known: number; spare: (word: number) => boolean; opens: (word: number) => boolean; leaps: boolean; freeAfter: number }): Path {
  const STATES = leaps ? LEAPT + 1 : LEAPT;
  const rows = heard.length + 1;
  const cols = want.length + 1;
  const starts = want.flatMap((sound, at) => (want[at - 1]?.word === sound.word ? [] : [at]));
  const first = starts.find(at => want[at].word >= from) ?? want.length;
  const returnsTo = starts.filter(at => want[at].word <= known);
  const kinds: Sound[] = [];
  const kindOf = want.map(sound => {
    const same = kinds.findIndex(kind => kind.letter === sound.letter && kind.soft === sound.soft);
    return same === -1 ? kinds.push(sound) - 1 : same;
  });
  const wordStarts = new Set(starts);
  const skipping = want.map((sound, at) => (spare(sound.word) ? { open: SKIP_SPARE, on: 0 } : { open: skipCost(sound, true, wordStarts.has(at)), on: skipCost(sound, false, wordStarts.has(at)) }));
  const matching = heard.map(sound => kinds.map(kind => matchCost(kind, sound, doubt)));

  const cost = new Float64Array(rows * cols * STATES).fill(Infinity);
  const came = new Uint8Array(rows * cols * STATES);
  const left = new Int32Array(rows);
  const leapt = new Int32Array(rows * cols);
  const cell = (i: number, j: number) => (i * cols + j) * STATES;
  const reach = (to: number, before: number, open: number, on: number, same: number) => {
    for (let state = 0; state < STATES; state++) {
      const value = cost[before + state] + (state === same ? on : open);
      if (value < cost[to]) { cost[to] = value; came[to] = state; }
    }
  };
  const lowest = (i: number, j: number) => {
    let state = 0;
    for (let other = 1; other < STATES; other++) if (cost[cell(i, j) + other] < cost[cell(i, j) + state]) state = other;
    return state;
  };
  const least = (i: number, j: number) => cost[cell(i, j) + lowest(i, j)];
  const skip = (i: number) => {
    for (let j = 1; j < cols; j++) reach(cell(i, j) + SKIP, cell(i, j - 1), skipping[j - 1].open, skipping[j - 1].on, SKIP);
  };
  const goBack = (i: number) => {
    let best = 0;
    for (let j = 1; j < cols; j++) if (least(i, j) < least(i, best)) best = j;
    left[i] = best;
    const state = lowest(i, best);
    const value = least(i, best) + GO_BACK;
    for (const at of returnsTo) {
      if (at === best || value >= least(i, at)) continue;
      cost[cell(i, at) + RETURN] = value;
      came[cell(i, at) + RETURN] = state;
    }
  };

  const leap = (i: number) => {
    let best = 0;
    for (let j = 1; j < cols; j++) {
      const value = least(i, best) + (opens(want[j]?.word) ? LEAP_TO_AYAH : LEAP) + (j - best) * LEAP_ON;
      if (wordStarts.has(j) && value < least(i, j)) {
        cost[cell(i, j) + LEAPT] = value;
        came[cell(i, j) + LEAPT] = lowest(i, best);
        leapt[i * cols + j] = best;
      }
      if (least(i, j) < least(i, best)) best = j;
    }
  };

  const [stop, ...later] = starts.filter(at => want[at].word >= freeAfter);
  const jump = (i: number) => {
    const value = least(i, stop);
    for (const at of later) {
      if (value >= least(i, at)) continue;
      cost[cell(i, at) + RETURN] = value;
      came[cell(i, at) + RETURN] = lowest(i, stop);
      left[i] = stop;
    }
  };

  cost[cell(0, first)] = 0;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; i > 0 && j < cols; j++) {
      const { letter } = heard[i - 1];
      const match = j > 0 ? matching[i - 1][kindOf[j - 1]] : 0;
      if (j > 0) reach(cell(i, j) + MATCH, cell(i - 1, j - 1), match, match, NEVER);
      reach(cell(i, j) + EXTRA, cell(i - 1, j), extraCost(letter, true), extraCost(letter, false), EXTRA);
    }
    skip(i);
    if (leaps) leap(i);
    goBack(i);
    if (later.length) jump(i);
    skip(i);
  }

  let end = first;
  for (let j = 0; j < cols; j++) if (least(rows - 1, j) < least(rows - 1, end) || (least(rows - 1, j) === least(rows - 1, end) && j > end)) end = j;
  const visits: Visit[] = [];
  let joined = false;
  let returning = false;
  let extras = 0;
  let trailing = 0;
  let landing = -1;
  let previous = 0;
  let i = rows - 1;
  let j = end;
  let state = lowest(i, j);
  while (i > 0 || j !== first || state === RETURN) {
    if (state !== LEAPT || landing === -1) previous = came[cell(i, j) + state];
    if (state === LEAPT && landing === -1) landing = leapt[i * cols + j];
    if (state === EXTRA) { extras++; i--; }
    else if (state === RETURN) {
      if (visits.length) visits[0].before += extras;
      else trailing = extras;
      extras = 0;
      j = left[i];
      joined = false;
      returning = true;
    } else {
      const { word } = want[j - 1];
      if (!visits.length && !returning) trailing = extras;
      if (joined && visits[0].word === word) visits[0].inside += extras;
      else {
        if (joined) visits[0].before += extras;
        visits.unshift({ word, sounds: [], before: 0, inside: 0, after: extras, until: -1, returns: returning });
      }
      extras = 0;
      joined = true;
      returning = false;
      const said = state === MATCH;
      visits[0].sounds.unshift({ at: j - 1, heard: said ? i - 1 : -1, matched: said && matching[i - 1][kindOf[j - 1]] < 1 });
      if (said) { visits[0].until = Math.max(visits[0].until, heard[i - 1].at); i--; }
      j--;
    }
    if (state === LEAPT && j !== landing) continue;
    landing = -1;
    state = previous;
  }
  if (visits.length) visits[0].before += extras;
  else trailing += extras;
  return { visits, end, trailing, cost: least(rows - 1, end) };
}
