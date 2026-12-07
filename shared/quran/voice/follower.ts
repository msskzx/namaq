import { bestPath, FRAME_SECONDS } from './ctc';
import { followRecitation } from './follow';
import { MelStream, SAMPLE_RATE } from './logMel';

export type Listen = (mel: Float32Array, frames: number) => Promise<{ logprobs: Float32Array; frames: number }>;
export type WordVerdict = 'right' | 'wrong' | 'skipped' | 'forgotten';
export type WordEvent = { word: number; heard: WordVerdict };

export const PAUSE_SECONDS = 1;
export const FORGET_SECONDS = 5;
const LEAD_SECONDS = 0.4;
const LOOK_AHEAD = 40;
const SHORTEST_SECONDS = 0.3;
const VOICE_STEP = SAMPLE_RATE / 50;
const VOICE_SHARE = 0.1;
const LOUDEST_FADE = 0.999;
const SILENCE_LEVEL = 0.003;

export function createFollower({ listen, symbols }: { listen: Listen; symbols: readonly string[] }) {
  let words: readonly string[] = [];
  const stream = new MelStream();
  stream.push(new Float32Array(LEAD_SECONDS * SAMPLE_RATE));
  let next = 0;
  let from = 0;
  let loudest = 0;
  let lastVoice = LEAD_SECONDS;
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
  const step = async (): Promise<WordEvent[]> => {
    if (next >= words.length) return [];
    const window = stream.since(from);
    if (window.frames * FRAME_SECONDS / 2 < SHORTEST_SECONDS) return [];
    const output = await listen(window.mel, window.frames);
    const heard = bestPath(output.logprobs, output.frames, symbols);
    const now = stream.seconds;
    const quiet = now - Math.max(lastVoice, from);
    const ahead = words.slice(next, next + LOOK_AHEAD);
    const finished = quiet >= PAUSE_SECONDS;
    const followed = followRecitation(ahead, heard.text, finished);
    const decided = followed.findIndex(word => word.heard === 'pending' || word.heard === 'ahead');
    const firm = followed.slice(0, decided === -1 ? followed.length : decided);
    const lastRight = firm.findLastIndex(word => word.heard === 'right');
    const lastSaid = firm.findLastIndex(word => word.heard !== 'skipped');
    const done = (finished ? lastSaid : lastRight) + 1;
    const events: WordEvent[] = followed.slice(0, done).map((word, at) => ({ word: next + at, heard: word.heard as WordVerdict }));
    if (events.length) {
      const until = Math.max(...followed.slice(0, done).map(word => word.until));
      from = until >= 0 ? window.start + heard.times[until] + FRAME_SECONDS : now;
    } else if (quiet >= FORGET_SECONDS) {
      events.push({ word: next, heard: 'forgotten' });
      from = now;
    }
    next += events.length;
    stream.forget(from);
    return events;
  };
  const follow = (upcoming: readonly string[], { fresh }: { fresh: boolean }) => {
    words = upcoming;
    next = 0;
    if (!fresh) return;
    from = stream.seconds;
    stream.forget(from);
  };
  return {
    hear,
    step,
    follow,
  };
}
