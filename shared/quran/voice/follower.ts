import { bestPath, FRAME_SECONDS, likelier } from './ctc';
import { followOpening, followRecitation, type Followed } from './follow';
import { MAX_FRAMES, MelStream, SAMPLE_RATE } from './logMel';

export type Listen = (mel: Float32Array, frames: number) => Promise<{ logprobs: Float32Array; frames: number }>;
export type WordVerdict = 'right' | 'wrong' | 'skipped' | 'forgotten';
export type WordEvent = { word: number; heard: WordVerdict };

export const PAUSE_SECONDS = 1;
export const FORGET_SECONDS = 5;
// see docs/quality/voice-vowels.md
export const VOWEL_CERTAINTY = 4;
const ISTIADHA = ['أَعُوذُ', 'بِٱللَّهِ', 'مِنَ', 'ٱلشَّيۡطَٰنِ', 'ٱلرَّجِيمِ'];
const LEAD_SECONDS = 0.4;
const LOOK_AHEAD = 40;
const SHORTEST_SECONDS = 0.3;
const VOICE_STEP = SAMPLE_RATE / 50;
const VOICE_SHARE = 0.1;
const LOUDEST_FADE = 0.999;
const SILENCE_LEVEL = 0.003;

export function createFollower({ listen, symbols, basmala }: { listen: Listen; symbols: readonly string[]; basmala: readonly string[] }) {
  const leads = [ISTIADHA, basmala, [...ISTIADHA, ...basmala]];
  let words: readonly string[] = [];
  const stream = new MelStream();
  stream.push(new Float32Array(LEAD_SECONDS * SAMPLE_RATE));
  let next = 0;
  let from = 0;
  let loudest = 0;
  let lastVoice = LEAD_SECONDS;
  let begun = false;
  let waitingSince = 0;
  let heardSeconds = LEAD_SECONDS;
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
  const step = async (): Promise<WordEvent[]> => {
    if (next >= words.length) {
      from = stream.seconds;
      waitingSince = from;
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
    const ahead = words.slice(next, next + LOOK_AHEAD);
    const finished = quiet >= PAUSE_SECONDS;
    const followed = begun ? followRecitation(ahead, heard.text, finished) : followOpening(leads, ahead, heard.text, finished);
    const decided = followed.findIndex(word => word.heard === 'pending' || word.heard === 'ahead');
    const firm = followed.slice(0, decided === -1 ? followed.length : decided);
    const lastRight = firm.findLastIndex(word => word.heard === 'right');
    const lastSaid = firm.findLastIndex(word => word.heard !== 'skipped');
    const done = !begun && lastRight === -1 ? 0 : (finished ? lastSaid : lastRight) + 1;
    const slipped = (word: Followed) => word.slips.some(({ at, said, want }) => likelier(output.logprobs, symbols, heard.times[at], want, said) > VOWEL_CERTAINTY);
    const events: WordEvent[] = followed.slice(0, done).map((word, at) => ({ word: next + at, heard: word.heard === 'right' && slipped(word) ? 'wrong' : word.heard as WordVerdict }));
    if (events.length) {
      begun = true;
      const until = Math.max(...followed.slice(0, done).map(word => word.until));
      from = until >= 0 ? window.start + heard.times[until] + FRAME_SECONDS : now;
      waitingSince = from;
    } else if (!begun) {
      if (!heard.text || finished || window.frames >= MAX_FRAMES) from = Math.max(from, now - PAUSE_SECONDS);
    } else if (quiet >= FORGET_SECONDS || window.frames >= MAX_FRAMES) {
      events.push({ word: next, heard: quiet >= FORGET_SECONDS ? 'forgotten' : 'wrong' });
      from = now;
      waitingSince = now;
    }
    next += events.length;
    stream.forget(from);
    return events;
  };
  const follow = (upcoming: readonly string[], { fresh, waits = false }: { fresh: boolean; waits?: boolean }) => {
    if (waits) begun = false;
    words = upcoming;
    next = 0;
    generation++;
    if (!fresh) return;
    from = stream.seconds;
    waitingSince = from;
    stream.forget(from);
  };
  return {
    hear,
    step,
    follow,
  };
}
