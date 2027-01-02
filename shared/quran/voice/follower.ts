import { LEAP } from './align';
import { saysWord } from './confirm';
import { bestPath, FRAME_SECONDS, likelier, type Heard } from './ctc';
import { follow, followOpening, type Followed } from './follow';
import { MAX_FRAMES, MelStream, SAMPLE_RATE } from './logMel';
import { findPlace, isSign, withoutLeads, type Search, type SoundBook } from './place';
import { expectedSounds, heardSounds } from './spoken';

export type Listen = (mel: Float32Array, frames: number) => Promise<{ logprobs: Float32Array; frames: number }>;
export type Confirm = (samples: Float32Array) => Promise<string>;
export type WordVerdict = 'right' | 'wrong' | 'skipped' | 'forgotten';
export type WordEvent = { word: number; heard: WordVerdict };
export type Seek = { book: SoundBook; here: string; found: (key: string) => void };

export const PAUSE_SECONDS = 1;
export const FORGET_SECONDS = 5;
// see docs/quality/voice-vowels.md
export const VOWEL_CERTAINTY = 4;
const SECOND_THOUGHT = 7;
const ISTIADHA = ['أَعُوذُ', 'بِٱللَّهِ', 'مِنَ', 'ٱلشَّيۡطَٰنِ', 'ٱلرَّجِيمِ'];
const CLOSING_SECONDS = 0.3;
const LEAD_SECONDS = 0.4;
const LOOK_AHEAD = 25;
const LOOK_FAR = 80;
const FITS_WORDS = 12;
const LOOK_BACK = 40;
const KEPT_WORDS = 2;
const OPENING_RIGHT = 3;
const SEEK_LETTERS = 45;
const RESTART_SECONDS = 1;
const RESTART_SOUNDS = 8;
const RESTART_LETTERS = 2 * SEEK_LETTERS;
const BEFORE_PLACE = 0.1;
const SHORTEST_SECONDS = 0.3;
const SAME_SAYING_SECONDS = 0.5;
const STRAY_SOUNDS = 12;
const BACK_RIGHT = 2;
const FITS_COST = 0.3;
const VOICE_STEP = SAMPLE_RATE / 50;
const VOICE_SHARE = 0.1;
const LOUDEST_FADE = 0.999;
const SILENCE_LEVEL = 0.003;

type Said = { word: string; spare: boolean; opens: boolean; heard: WordVerdict; until: number; slipped?: { vowels: number }; doubted?: boolean };

export function createFollower({ listen, symbols, basmala, confirm }: { listen: Listen; symbols: readonly string[]; basmala: readonly string[]; confirm?: Confirm }) {
  const leads = [ISTIADHA, basmala];
  const opensWithBasmala = (first: readonly string[]) => basmala.every((word, at) => first[at] === word);
  let runUps: readonly (readonly string[])[] = [];
  const leadsTo = (first: readonly string[]) => [...(opensWithBasmala(first) ? [ISTIADHA] : [ISTIADHA, basmala, [...ISTIADHA, ...basmala]]), ...runUps.flatMap(runUp => [runUp, [...ISTIADHA, ...runUp]])];
  let words: readonly string[] = [];
  let spare: readonly boolean[] = [];
  let opening: readonly boolean[] = [];
  const stream = new MelStream();
  stream.push(new Float32Array(LEAD_SECONDS * SAMPLE_RATE));
  let next = 0;
  let past: Said[] = [];
  let resume = 0;
  let from = 0;
  let loudest = 0;
  let lastVoice = LEAD_SECONDS;
  let begun = false;
  let astray: { cleared: number } | null = null;
  let movedOn = 0;
  let waitingSince = 0;
  let lastLetter = -Infinity;
  let restarted = { at: 0, rights: 0, cued: false, signed: false };
  let heardSeconds = LEAD_SECONDS;
  const listenFrom = (time: number) => {
    from = time;
    resume = 0;
    waitingSince = Math.max(waitingSince, time);
  };
  const dropHeard = (now: number) => {
    listenFrom(Math.max(from, now - PAUSE_SECONDS));
    stream.forget(from);
  };
  const hear = (chunk: Float32Array) => {
    stream.push(chunk);
    for (let at = 0; at < chunk.length; at += VOICE_STEP) {
      const part = chunk.subarray(at, at + VOICE_STEP);
      const level = Math.sqrt(part.reduce((sum, sample) => sum + sample * sample, 0) / part.length);
      loudest = Math.max(level, loudest * LOUDEST_FADE);
      heardSeconds += part.length / SAMPLE_RATE;
      if (level > loudest * VOICE_SHARE && level > SILENCE_LEVEL) lastVoice = heardSeconds;
    }
  };
  let generation = 0;
  let seek: Seek | null = null;
  let elsewhere: (() => Seek) | null = null;
  let shown = 0;
  let placed = false;
  let searched: { text: string; book: SoundBook; search: Search } | null = null;
  const look = (book: SoundBook, text: string) => {
    if (searched?.text !== text || searched.book !== book) searched = { text, book, search: findPlace(book, text, leads) };
    return searched.search;
  };
  const goesTo = ({ book, here, found }: Seek, heard: Heard, start: number, since = waitingSince) => {
    const first = heard.times.findIndex(time => start + time >= since);
    const text = first === -1 ? '' : heard.text.slice(first);
    const { found: to, letters } = look(book, text);
    const moves = !!to && to.key !== here;
    if (moves) {
      from = Math.max(from, start + heard.times[first + to.from] - BEFORE_PLACE);
      past = [];
      resume = 0;
      seek = null;
      placed = true;
      stream.forget(from);
      found(to.key);
    }
    return { moves, stays: !!to && !moves, letters };
  };
  const step = async (): Promise<WordEvent[]> => {
    if (placed) return [];
    const atEnd = next >= words.length;
    if (atEnd && !seek) {
      from = Math.max(from, stream.seconds - FORGET_SECONDS);
      stream.forget(from);
      return [];
    }
    const window = stream.since(from);
    if (window.frames * FRAME_SECONDS / 2 < SHORTEST_SECONDS) return [];
    const asked = generation;
    const output = await listen(window.mel, window.frames);
    if (asked !== generation) return [];
    const heard = bestPath(output.logprobs, output.frames, symbols);
    const now = stream.seconds;
    const quiet = now - Math.max(lastVoice, waitingSince);
    const heardSince = (time: number, until?: number) => {
      const first = heard.times.findIndex(at => window.start + at >= time);
      return first === -1 ? '' : heard.text.slice(first, until);
    };
    heard.times.forEach((time, index) => {
      const at = window.start + time;
      if (at - lastLetter >= RESTART_SECONDS) {
        const signed = from <= restarted.at ? isSign(heardSince(restarted.at, index), leads) : restarted.signed && !restarted.rights;
        restarted = { at: at - BEFORE_PLACE, rights: 0, cued: signed || (restarted.cued && !restarted.rights), signed: false };
      }
      lastLetter = Math.max(lastLetter, at);
    });
    if (from <= restarted.at) restarted.signed = isSign(heardSince(restarted.at), leads);
    const soundsSince = (time: number) => heardSounds(heardSince(time)).length;
    const fitsText = (text: string, said: readonly string[], freeAfter = Infinity) => follow(said, text, { finished: false, freeAfter }).cost <= heardSounds(text).length * FITS_COST;
    const opensAgain = (text: string, early: readonly string[], rest: readonly string[]) => [ISTIADHA, basmala, [...ISTIADHA, ...basmala]].some(lead => fitsText(text, [...early, ...lead, ...rest.slice(0, FITS_WORDS)]));
    const textAnew = withoutLeads(heardSince(restarted.at), leads);
    const soundsAnew = heardSounds(textAnew).length;
    const startsAnew = from <= restarted.at && restarted.rights < OPENING_RIGHT && soundsAnew < RESTART_LETTERS;
    const fitsHere = () => fitsText(textAnew, [...past.map(({ word }) => word), ...words.slice(next, next + LOOK_FAR)], 0);
    if (elsewhere && startsAnew && soundsAnew >= RESTART_SOUNDS) {
      const place = elsewhere();
      const { found, cued } = look(place.book, heardSince(restarted.at));
      if (seek?.book !== place.book && found && (cued || restarted.cued) && !fitsHere() && goesTo(place, heard, window.start, restarted.at).moves) return [];
    }
    if (atEnd) {
      if (!seek) return [];
      const { moves, letters } = goesTo(seek, heard, window.start);
      if (!moves && (letters >= SEEK_LETTERS || quiet >= FORGET_SECONDS || window.frames >= MAX_FRAMES)) dropHeard(now);
      return [];
    }
    const endOf = (at: number) => window.start + heard.times[at] + FRAME_SECONDS;
    const isLost = () => {
      const text = heardSince(waitingSince);
      const sounds = heardSounds(text).length;
      const early = words.slice(next, shown);
      if (sounds - expectedSounds(early).length < STRAY_SOUNDS) return false;
      const rest = words.slice(next + early.length, next + LOOK_FAR);
      return !opensAgain(text, early, rest) && !fitsText(text, [...early, ...rest], early.length);
    };
    const doubt = (at: number, letter: string) => likelier(output.logprobs, symbols, heard.times[at], letter, heard.text[at]);
    const known = past.length;
    const waited = soundsSince(movedOn) >= STRAY_SOUNDS;
    const leaps = waited || soundsSince(waitingSince) >= LEAP || (resume < 0 && past.slice(resume).some(({ heard }) => heard === 'skipped'));
    const upcoming = words.slice(next, next + (waited ? LOOK_FAR : LOOK_AHEAD));
    const paused = quiet >= PAUSE_SECONDS;
    const isSpare = (at: number) => (at < known ? past[at].spare : !!spare[next + at - known]);
    const opensAyah = (at: number) => (at < known ? past[at]?.opens : !!opening[next + at - known]);
    const { followed, passed, sure, finished } = begun
      ? { ...follow([...past.map(({ word }) => word), ...upcoming], heard.text, { finished: paused, doubt, from: known + resume, known, spare: isSpare, opens: opensAyah, leaps }), sure: true }
      : followOpening(leadsTo(upcoming), upcoming, heard.text, { finished: paused, doubt, spare: at => !!spare[next + at] });
    const behind = begun ? followed.slice(0, known) : [];
    const ahead = followed.slice(behind.length);
    const decided = ahead.findIndex(word => word.heard === 'pending' || word.heard === 'ahead');
    const firm = ahead.slice(0, decided === -1 ? ahead.length : decided);
    const rights = firm.filter(word => word.heard === 'right').length;
    const lastRight = firm.findLastIndex(word => word.heard === 'right');
    const lastSaid = firm.findLastIndex(word => word.heard !== 'skipped');
    const opens = begun || (sure && (firm[0]?.heard === 'right' || rights >= OPENING_RIGHT || (finished && rights > 0)));
    const soon = ahead[firm.length];
    const whole = begun && soon?.heard === 'pending' && soon.full;
    const closes = whole && next + firm.length + 1 === words.length && (quiet >= CLOSING_SECONDS || soon.until < heard.text.length - 1);
    const done = !opens ? 0 : closes ? firm.length + 1 : finished ? lastSaid + 1 : whole ? firm.length : lastRight + 1;
    const slipped = (word: Followed, certainty = VOWEL_CERTAINTY) => word.slips.some(({ at, said, want }) => likelier(output.logprobs, symbols, heard.times[at], want, said) > certainty);
    const judged = (word: Followed): WordVerdict => (word.heard !== 'right' && word.heard !== 'pending' ? word.heard as WordVerdict : slipped(word) ? 'wrong' : 'right');
    const slipOf = (word: Followed) => (word.heard === 'right' && slipped(word) ? { vowels: word.vowels } : undefined);
    const revised = (): WordEvent[] => behind.flatMap((word, at) => {
      const before = past[at];
      const slip = slipOf(word);
      const doubted = !!slip && slipped(word, SECOND_THOUGHT);
      const twice = doubted && !!before.doubted;
      before.doubted = doubted;
      const until = endOf(word.latest);
      const sameSaying = Math.abs(until - before.until) <= SAME_SAYING_SECONDS;
      const turnsRed = before.heard === 'right' && twice && sameSaying && !before.spare;
      const clears = before.heard !== 'right' && !slip && (!before.slipped || !sameSaying || word.vowels > before.slipped.vowels);
      if (word.heard !== 'right' || (!turnsRed && !clears)) return [];
      const heard = turnsRed ? 'wrong' : 'right';
      Object.assign(before, { heard, until, slipped: slip });
      return [{ word: at - known - Math.max(0, shown - next), heard }];
    });
    if (seek) {
      const { moves, stays, letters } = goesTo(seek, heard, window.start);
      if (moves) return [];
      if (begun && !letters) {
        if (quiet >= FORGET_SECONDS || window.frames >= MAX_FRAMES) dropHeard(now);
        return revised();
      }
      const wrongAt = firm.findIndex(word => word.heard !== 'right' || slipped(word));
      const run = opens ? Math.min(done, wrongAt === -1 ? firm.length : wrongAt) : 0;
      const over = !heard.text || stays || run >= OPENING_RIGHT + (opensWithBasmala(words) ? basmala.length : 0) || letters >= SEEK_LETTERS || quiet >= FORGET_SECONDS || window.frames >= MAX_FRAMES;
      if (!over) {
        const more = Array.from({ length: Math.max(0, run - shown) }, (_, at): WordEvent => ({ word: shown + at, heard: 'right' }));
        const events = revised();
        shown = Math.max(shown, run);
        return [...events, ...more];
      }
      if (opens) seek = null;
    }
    const doubted = ({ heard }: Followed, at: number) => (heard === 'wrong' || heard === 'skipped') && !spare[next + at];
    const heardAgain = confirm && ahead.slice(0, done).some(doubted) ? await confirm(stream.samplesSince(window.start)) : '';
    if (asked !== generation) return [];
    const events = revised();
    const judgedNow: WordEvent[] = ahead.slice(0, done).map((word, at) => {
      const [before = '', said, after = ''] = [words[next + at - 1], words[next + at], words[next + at + 1]];
      return { word: next + at, heard: !doubted(word, at) || !saysWord(heardAgain, before, said, after) ? judged(word) : slipped(word) ? 'wrong' : 'right' };
    });
    const rightIn = (told: readonly WordEvent[]) => told.filter(({ heard }) => heard === 'right').length;
    if (astray) {
      astray.cleared += rightIn(events);
      if (closes || astray.cleared + rightIn(judgedNow) >= BACK_RIGHT) astray = null;
    }
    const fresh = astray ? [] : judgedNow;
    if (fresh.length) begun = true;
    if (rightIn(fresh)) movedOn = now;
    restarted.rights += rightIn(fresh);
    past.push(...fresh.map(({ word, heard }, at) => ({ word: words[word], spare: !!spare[word], opens: !!opening[word], heard, until: endOf(ahead[at].latest), slipped: slipOf(ahead[at]) })));
    if (begun) {
      const heardOut = [...passed, ...(closes ? [{ word: known + firm.length, until: soon.until }] : [])].filter(({ word }) => word < known + fresh.length);
      const mayMove = (time: number) => !startsAnew || time <= restarted.at || restarted.rights >= OPENING_RIGHT;
      const settled = heardOut.slice(0, -KEPT_WORDS).findLast(({ until }) => mayMove(endOf(until)));
      if (settled) from = endOf(settled.until);
      resume = settled ? settled.word + 1 - past.length : resume - fresh.length;
      const latest = heardOut.at(-1);
      if (latest) waitingSince = Math.max(waitingSince, endOf(latest.until));
    }
    next += fresh.length;
    if (!begun && (!heard.text || (finished && !startsAnew) || window.frames >= MAX_FRAMES)) from = Math.max(from, now - PAUSE_SECONDS);
    if (begun && !fresh.length && (quiet >= FORGET_SECONDS || window.frames >= MAX_FRAMES)) {
      const lost = quiet >= FORGET_SECONDS ? 'forgotten' : 'wrong';
      past.push({ word: words[next], spare: !!spare[next], opens: !!opening[next], heard: lost, until: now });
      fresh.push({ word: next++, heard: lost });
      listenFrom(now);
    } else if (begun && !fresh.length && !seek && isLost()) {
      if (!astray) {
        fresh.push(...words.slice(next, Math.max(next, shown) + 1).map((_, at): WordEvent => ({ word: next + at, heard: next + at < shown ? 'right' : 'wrong' })));
        past.push(...fresh.map(({ word, heard }) => ({ word: words[word], spare: !!spare[word], opens: !!opening[word], heard, until: now })));
        next += fresh.length;
      }
      astray = { cleared: 0 };
      if (startsAnew) {
        listenFrom(restarted.at);
        waitingSince = now;
      } else dropHeard(now);
      resume = -1;
    }
    past = past.slice(-LOOK_BACK - LOOK_FAR);
    const leftOut = past.findIndex(({ heard }) => heard === 'skipped');
    const latest = Math.max(0, past.length - LOOK_BACK);
    past = past.slice(leftOut === -1 ? latest : Math.min(leftOut, latest));
    if (past.length + resume < 0) resume = -past.length;
    stream.forget(from);
    const told = [...events, ...fresh.filter(({ word, heard }) => word >= shown || heard !== 'right')];
    shown = Math.max(shown, next);
    if (whole && fresh.length === firm.length && shown === next && next + 1 < words.length) told.push({ word: shown++, heard: 'right' });
    return told;
  };
  const followFrom = (upcoming: readonly string[], { fresh, waits = false, seeks = null, anywhere = null, spares = [], openings = [], after = [] }: { fresh: boolean; waits?: boolean; seeks?: Seek | null; anywhere?: (() => Seek) | null; spares?: readonly boolean[]; openings?: readonly boolean[]; after?: readonly (readonly string[])[] }) => {
    if (waits) begun = false;
    if (waits || fresh) astray = null;
    seek = seeks;
    elsewhere = anywhere;
    searched = null;
    shown = 0;
    placed = false;
    words = upcoming;
    spare = spares;
    opening = openings;
    runUps = after;
    next = 0;
    generation++;
    if (!fresh) return;
    past = [];
    listenFrom(stream.seconds);
    stream.forget(from);
  };
  return {
    hear,
    step,
    follow: followFrom,
  };
}
