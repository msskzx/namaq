import { bestPath, FRAME_SECONDS, likelier } from './ctc';
import { follow, followOpening, type Followed } from './follow';
import { MAX_FRAMES, MelStream, SAMPLE_RATE } from './logMel';
import { findPlace, type Place, type SoundBook } from './place';

export type Listen = (mel: Float32Array, frames: number) => Promise<{ logprobs: Float32Array; frames: number }>;
export type WordVerdict = 'right' | 'wrong' | 'skipped' | 'forgotten';
export type WordEvent = { word: number; heard: WordVerdict };
export type Seek = { book: SoundBook; here: string; found: (place: Place) => void };

export const PAUSE_SECONDS = 1;
export const FORGET_SECONDS = 5;
// see docs/quality/voice-vowels.md
export const VOWEL_CERTAINTY = 4;
const ISTIADHA = ['أَعُوذُ', 'بِٱللَّهِ', 'مِنَ', 'ٱلشَّيۡطَٰنِ', 'ٱلرَّجِيمِ'];
const LEAD_SECONDS = 0.4;
const LOOK_AHEAD = 25;
const LOOK_BACK = 40;
const KEPT_WORDS = 2;
const OPENING_RIGHT = 3;
const SEEK_LETTERS = 45;
const BEFORE_PLACE = 0.1;
const SHORTEST_SECONDS = 0.3;
const VOICE_STEP = SAMPLE_RATE / 50;
const VOICE_SHARE = 0.1;
const LOUDEST_FADE = 0.999;
const SILENCE_LEVEL = 0.003;

type Said = { word: string; heard: WordVerdict };

export function createFollower({ listen, symbols, basmala }: { listen: Listen; symbols: readonly string[]; basmala: readonly string[] }) {
  const opensWithBasmala = (first: readonly string[]) => basmala.every((word, at) => first[at] === word);
  const leadsTo = (first: readonly string[]) => (opensWithBasmala(first) ? [ISTIADHA] : [ISTIADHA, basmala, [...ISTIADHA, ...basmala]]);
  let words: readonly string[] = [];
  const stream = new MelStream();
  stream.push(new Float32Array(LEAD_SECONDS * SAMPLE_RATE));
  let next = 0;
  let past: Said[] = [];
  let resume = 0;
  let from = 0;
  let loudest = 0;
  let lastVoice = LEAD_SECONDS;
  let begun = false;
  let waitingSince = 0;
  let heardSeconds = LEAD_SECONDS;
  const listenFrom = (time: number) => {
    from = time;
    resume = 0;
    waitingSince = Math.max(waitingSince, time);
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
  let shown = 0;
  let placed = false;
  const step = async (): Promise<WordEvent[]> => {
    if (placed) return [];
    if (next >= words.length) {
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
    const endOf = (at: number) => window.start + heard.times[at] + FRAME_SECONDS;
    const doubt = (at: number, letter: string) => likelier(output.logprobs, symbols, heard.times[at], letter, heard.text[at]);
    const known = past.length;
    const upcoming = words.slice(next, next + LOOK_AHEAD);
    const paused = quiet >= PAUSE_SECONDS;
    const { followed, passed, sure, finished } = begun
      ? { ...follow([...past.map(({ word }) => word), ...upcoming], heard.text, { finished: paused, doubt, from: known + resume, known }), sure: true }
      : followOpening(leadsTo(upcoming), upcoming, heard.text, { finished: paused, doubt });
    const behind = begun ? followed.slice(0, known) : [];
    const ahead = followed.slice(behind.length);
    const decided = ahead.findIndex(word => word.heard === 'pending' || word.heard === 'ahead');
    const firm = ahead.slice(0, decided === -1 ? ahead.length : decided);
    const rights = firm.filter(word => word.heard === 'right').length;
    const lastRight = firm.findLastIndex(word => word.heard === 'right');
    const lastSaid = firm.findLastIndex(word => word.heard !== 'skipped');
    const opens = begun || (sure && (firm[0]?.heard === 'right' || rights >= OPENING_RIGHT || (finished && rights > 0)));
    const done = !opens ? 0 : (finished ? lastSaid : lastRight) + 1;
    const slipped = (word: Followed) => word.slips.some(({ at, said, want }) => likelier(output.logprobs, symbols, heard.times[at], want, said) > VOWEL_CERTAINTY);
    const judged = (word: Followed): WordVerdict => (word.heard === 'right' && slipped(word) ? 'wrong' : word.heard as WordVerdict);
    const events: WordEvent[] = behind.flatMap((word, at) => {
      if (past[at].heard === 'right' || word.heard !== 'right' || slipped(word)) return [];
      past[at].heard = 'right';
      return [{ word: at - known, heard: 'right' as const }];
    });
    if (seek) {
      const { here, found } = seek;
      const search = findPlace(seek.book, heard.text, [ISTIADHA, basmala, [...ISTIADHA, ...basmala]], here);
      if (search.found && (search.found.place.key !== here || search.found.place.word > 0)) {
        from = Math.max(from, window.start + heard.times[search.found.from] - BEFORE_PLACE);
        seek = null;
        placed = true;
        stream.forget(from);
        found(search.found.place);
        return [];
      }
      const wrongAt = firm.findIndex(word => word.heard !== 'right' || slipped(word));
      const run = opens ? Math.min(done, wrongAt === -1 ? firm.length : wrongAt) : 0;
      const over = !heard.text || search.found || run >= OPENING_RIGHT + (opensWithBasmala(words) ? basmala.length : 0) || search.letters >= SEEK_LETTERS || quiet >= FORGET_SECONDS || window.frames >= MAX_FRAMES;
      if (!over) {
        const more = Array.from({ length: Math.max(0, run - shown) }, (_, at): WordEvent => ({ word: shown + at, heard: 'right' }));
        shown += more.length;
        return more;
      }
      if (opens) seek = null;
    }
    const fresh: WordEvent[] = ahead.slice(0, done).map((word, at) => ({ word: next + at, heard: judged(word) }));
    if (fresh.length) begun = true;
    past.push(...fresh.map(({ word, heard }) => ({ word: words[word], heard })));
    if (begun) {
      const heardOut = passed.filter(({ word }) => word < known + done);
      const settled = heardOut.at(-1 - KEPT_WORDS);
      if (settled) from = endOf(settled.until);
      resume = settled ? settled.word + 1 - past.length : resume - fresh.length;
      const latest = heardOut.at(-1);
      if (latest) waitingSince = Math.max(waitingSince, endOf(latest.until));
    }
    next += fresh.length;
    if (!begun && (!heard.text || finished || window.frames >= MAX_FRAMES)) from = Math.max(from, now - PAUSE_SECONDS);
    if (begun && !fresh.length && (quiet >= FORGET_SECONDS || window.frames >= MAX_FRAMES)) {
      const lost = quiet >= FORGET_SECONDS ? 'forgotten' : 'wrong';
      past.push({ word: words[next], heard: lost });
      fresh.push({ word: next++, heard: lost });
      listenFrom(now);
    }
    if (past.length > LOOK_BACK) past = past.slice(-LOOK_BACK);
    if (past.length + resume < 0) resume = -past.length;
    stream.forget(from);
    const told = shown;
    if (fresh.length) shown = 0;
    return [...events, ...fresh.filter(({ word }) => word >= told)];
  };
  const followFrom = (upcoming: readonly string[], { fresh, waits = false, seeks = null }: { fresh: boolean; waits?: boolean; seeks?: Seek | null }) => {
    if (waits) begun = false;
    seek = seeks;
    shown = 0;
    placed = false;
    words = upcoming;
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
