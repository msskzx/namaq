import { describe, expect, it } from 'vitest';
import { printedPages } from '../quranData';
import { ayahWordsOf, wordsOnly } from '../quranText/ayahWords';
import { createFollower, FORGET_SECONDS, VOWEL_CERTAINTY, type Listen, type WordEvent } from './follower';
import { MAX_FRAMES, SAMPLE_RATE } from './logMel';

const quran = ayahWordsOf(printedPages());
const wordsOf = (key: string) => wordsOnly(quran[key]);
const BASMALA = wordsOf('1:1');
const SYMBOLS = ['ب'];
const heardAs = (says: (frame: number) => boolean): Listen => async (_, frames) => {
  const out = Math.floor(frames / 2);
  const logprobs = new Float32Array(out * (SYMBOLS.length + 1));
  for (let frame = 0; frame < out; frame++) logprobs[frame * (SYMBOLS.length + 1) + (says(frame) ? 0 : 1)] = -Infinity;
  return { logprobs, frames: out };
};
const hearsNothing = heardAs(() => false);
const hearsTheFirstWord = () => {
  let said = false;
  const once: Listen = (mel, frames) => heardAs(frame => !said && frame === 0)(mel, frames);
  return { listen: once, over: () => { said = true; } };
};
const hum = (seconds: number) => Float32Array.from({ length: seconds * SAMPLE_RATE }, (_, at) => 0.2 * Math.sin(2 * Math.PI * 150 * at / SAMPLE_RATE));

const silence = (seconds: number) => new Float32Array(seconds * SAMPLE_RATE);

async function play(listen: Listen, sounds: Float32Array[], onEvent: () => void = () => {}) {
  const follower = createFollower({ listen, symbols: SYMBOLS, basmala: BASMALA });
  follower.follow(['ب\u0650', 'ب\u0650'], { fresh: false });
  const events: { at: number; event: WordEvent }[] = [];
  const sound = Float32Array.from(sounds.flatMap(part => [...part]));
  const step = SAMPLE_RATE / 4;
  for (let at = 0; at < sound.length; at += step) {
    follower.hear(sound.subarray(at, at + step));
    for (const event of await follower.step()) {
      events.push({ at: (at + step) / SAMPLE_RATE, event });
      onEvent();
    }
  }
  return events;
}

describe('a reciter who has not begun', () => {
  it('is waited for, in silence and in a noisy room, with no word given away', async () => {
    expect(await play(hearsNothing, [silence(FORGET_SECONDS * 3)])).toEqual([]);
    expect(await play(hearsNothing, [hum(MAX_FRAMES / 100 + 2)])).toEqual([]);
  });
});

describe('a page recited again from its start', () => {
  it('waits for its first word like the first time', async () => {
    const { listen, over } = hearsTheFirstWord();
    const follower = createFollower({ listen, symbols: SYMBOLS, basmala: BASMALA });
    follower.follow(['ب\u0650', 'ب\u0650'], { fresh: true });
    follower.hear(hum(1));
    follower.hear(silence(1.5));
    expect(await follower.step()).toEqual([{ word: 0, heard: 'right' }]);
    over();
    follower.follow(['ب\u0650', 'ب\u0650'], { fresh: true, waits: true });
    follower.hear(silence(FORGET_SECONDS * 2));
    expect(await follower.step()).toEqual([]);
  });
});

describe('a reciter who seeks refuge first', () => {
  const ISTIADHA = 'ءَعُۥۥذُبِللَااهِمِنَششَيطَاانِررَجِۦۦم';
  const letters = [...new Set(ISTIADHA + 'ذَاالِكَلكِتَاابُبِسمِللَااهِررَحمَاانِررَحِۦۦم')];
  const FRAMES_A_LETTER = 4;
  const FRAMES_A_SECOND = SAMPLE_RATE / 320;
  const recite = async (words: string[], said: string, { pause }: { pause: number }) => {
    const spoken = [...ISTIADHA, ...Array<string>(pause * FRAMES_A_SECOND / FRAMES_A_LETTER).fill(''), ...said];
    let from = 0;
    const listen: Listen = async (_, frames) => {
      const out = Math.floor(frames / 2);
      const logprobs = new Float32Array(out * (letters.length + 1)).fill(-Infinity);
      for (let frame = 0; frame < out; frame++) {
        const at = from - out + frame;
        const letter = at >= 0 && at % FRAMES_A_LETTER < FRAMES_A_LETTER - 1 ? letters.indexOf(spoken[at / FRAMES_A_LETTER | 0] || '-') : -1;
        logprobs[frame * (letters.length + 1) + letter + 1] = 0;
      }
      return { logprobs, frames: out };
    };
    const follower = createFollower({ listen, symbols: letters, basmala: BASMALA });
    follower.follow(words, { fresh: true });
    const events: WordEvent[] = [];
    const chunk = FRAMES_A_LETTER * 320;
    for (const letter of [...spoken, ...Array<string>(2 * FRAMES_A_SECOND / FRAMES_A_LETTER).fill('')]) {
      from += FRAMES_A_LETTER;
      follower.hear(letter ? hum(chunk / SAMPLE_RATE) : new Float32Array(chunk));
      events.push(...await follower.step());
    }
    return events;
  };

  it.each([0, 2])('has no word marked, with %i seconds between it and the ayah', async pause => {
    const right = (count: number) => Array.from({ length: count }, (_, word) => ({ word, heard: 'right' }));
    expect(await recite(wordsOf('2:2').slice(0, 2), 'ذَاالِكَلكِتَااب', { pause })).toEqual(right(2));
    expect(await recite(BASMALA, 'بِسمِللَااهِررَحمَاانِررَحِۦۦم', { pause })).toEqual(right(BASMALA.length));
  });
});

describe('a word said with another vowel', () => {
  const signs = ['ب', '\u064E', '\u0650'];
  const saysBa = (ahead: number): Listen => async (_, frames) => {
    const out = Math.floor(frames / 2);
    const logprobs = new Float32Array(out * (signs.length + 1)).fill(-20);
    for (let frame = 0; frame < out; frame++) logprobs[frame * (signs.length + 1) + (frame === 0 ? 1 : frame === 5 ? 2 : 0)] = 0;
    logprobs[5 * (signs.length + 1) + 3] = -ahead;
    return { logprobs, frames: out };
  };
  it.each([[VOWEL_CERTAINTY + 1, 'wrong'], [VOWEL_CERTAINTY - 1, 'right']])('that the model rates %f above the written one is %s', async (ahead, heard) => {
    const follower = createFollower({ listen: saysBa(ahead), symbols: signs, basmala: BASMALA });
    follower.follow(['ب\u0650'], { fresh: true });
    follower.hear(hum(1));
    follower.hear(silence(1.5));
    expect(await follower.step()).toEqual([{ word: 0, heard }]);
  });
});

describe('a word the reciter does not say', () => {
  it('is revealed as forgotten after the agreed silence, once the reciting began', async () => {
    const { listen, over } = hearsTheFirstWord();
    const events = await play(listen, [hum(1), silence(FORGET_SECONDS + 1.5)], over);
    expect(events.map(({ event }) => event)).toEqual([{ word: 0, heard: 'right' }, { word: 1, heard: 'forgotten' }]);
    expect(events[1].at - 1).toBeGreaterThanOrEqual(FORGET_SECONDS);
  });

  it('is not given away while the reciter is still making sound', async () => {
    const { listen, over } = hearsTheFirstWord();
    const events = await play(listen, [hum(1), silence(1.5), hum(FORGET_SECONDS + 1)], over);
    expect(events.map(({ event }) => event)).toEqual([{ word: 0, heard: 'right' }]);
  });
});

describe('a new place to follow from', () => {
  it('drops what the model was hearing for the old place', async () => {
    let release: () => void = () => {};
    const waiting: Listen = (mel, frames) => new Promise(resolve => { release = () => resolve(hearsNothing(mel, frames)); });
    const follower = createFollower({ listen: waiting, symbols: SYMBOLS, basmala: BASMALA });
    follower.follow(['بِسۡمِ'], { fresh: false });
    follower.hear(new Float32Array((FORGET_SECONDS + 1) * SAMPLE_RATE));
    const heard = follower.step();
    follower.follow(['ٱللَّهِ'], { fresh: true });
    release();
    expect(await heard).toEqual([]);
  });
});
