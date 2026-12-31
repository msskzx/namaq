import { describe, expect, it } from 'vitest';
import { printedPages } from '../quranData';
import { ayahWordsOf, wordsOnly } from '../quranText/ayahWords';
import type { MushafPage } from '../readerPage';
import type { RecitePosition } from '../recite';
import { pageModel, positionAt } from '../recitePage';
import { createFollower, FORGET_SECONDS, VOWEL_CERTAINTY, type Listen, type WordEvent } from './follower';
import { MAX_FRAMES, SAMPLE_RATE } from './logMel';
import { soundBook } from './place';
import { createRecitation } from './recitation';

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

describe('a reciter heard letter by letter', () => {
  const ISTIADHA = 'ءَعُۥۥذُبِللَااهِمِنَششَيطَاانِررَجِۦۦم';
  const SAID_BASMALA = 'بِسمِللَااهِررَحمَاانِررَحِۦۦم';
  const IKHLAS = 'قُلهُوَللَااهُءَحَد';
  const HAJJ = 'يَاااءَييُهَننَااسُتتَقُۥۥرَببَكُمءِننَزَلزَلَتَسسَااعَةِشَيءُنعَظِۦۦم';
  const letters = [...new Set(`${ISTIADHA}${SAID_BASMALA}${IKHLAS}${HAJJ}ذَاالِكَلكِتَاابُصفع`)];
  const FRAMES_A_LETTER = 4;
  const FRAMES_A_SECOND = SAMPLE_RATE / 320;
  const pause = (seconds: number) => Array<string>(seconds * FRAMES_A_SECOND / FRAMES_A_LETTER).fill('');
  const book = soundBook(Object.keys(quran).map(key => ({ key, words: wordsOf(key) })));
  const reader = (said: (string | number)[]) => {
    const spoken = said.flatMap(part => (typeof part === 'number' ? pause(part) : [...part]));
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
    const chunk = FRAMES_A_LETTER * 320;
    const play = async (onEvents: (events: WordEvent[]) => void) => {
      for (const letter of [...spoken, ...pause(2)]) {
        from += FRAMES_A_LETTER;
        follower.hear(letter ? hum(chunk / SAMPLE_RATE) : new Float32Array(chunk));
        onEvents(await follower.step());
      }
    };
    return { follower, play };
  };
  const recite = async (words: string[], ...said: (string | number)[]) => {
    const { follower, play } = reader(said);
    const verdicts: string[] = [];
    follower.follow(words, { fresh: true });
    await play(events => {
      const decided = verdicts.length;
      for (const { word, heard } of events) verdicts[word < 0 ? decided + word : word] = heard;
    });
    return verdicts;
  };
  const reciteWithOpen = async (page: number, ...said: (string | number)[]) => {
    const { follower, play } = reader(said);
    let model = pageModel(printedPages()[page - 1]);
    let position: RecitePosition = { start: model.order[0], shown: null, words: 0 };
    const verdicts = new Map<string, string>();
    const recitation = createRecitation({ follower, basmala: BASMALA, book: () => book, found: place => {
      model = pageModel(printedPages().find(({ items }) => pageModel({ items } as MushafPage).order.includes(place.key))!);
      position = positionAt(model, place);
    } });
    recitation.goTo(model, position);
    await play(events => {
      for (const { key, place, heard } of recitation.said(events)) verdicts.set(`${key}:${place}`, heard);
      position = recitation.advance()?.position ?? position;
      recitation.goTo(model, position);
    });
    return { from: position.start, heard: (ayah: string, words: number) => Array.from({ length: words }, (_, at) => verdicts.get(`${ayah}:${at}`)) };
  };
  const allRight = (words: string[]) => words.map(() => 'right');

  it.each([0, 2])('has no word marked after the isti\'adha, with %i seconds between it and the ayah', async seconds => {
    const words = wordsOf('2:2').slice(0, 2);
    expect(await recite(words, ISTIADHA, seconds, 'ذَاالِكَلكِتَااب')).toEqual(allRight(words));
    expect(await recite(BASMALA, ISTIADHA, seconds, SAID_BASMALA)).toEqual(allRight(BASMALA));
  });

  it.each([SAID_BASMALA, 'بِِللَه'])('has no word marked when the basmala before the surah is heard as %s', async basmala => {
    const words = wordsOf('112:1');
    for (const seconds of [0, 2]) expect(await recite(words, basmala, seconds, IKHLAS), `${seconds} seconds`).toEqual(allRight(words));
  });

  it('clears a slip when the reciter goes back and says it right', async () => {
    const words = [...wordsOf('112:1'), ...wordsOf('112:2')];
    const slipped = 'قُلهُوَللَااهُفَسف';
    expect((await recite(words, slipped)).slice(0, 4)).toEqual(['right', 'right', 'right', 'wrong']);
    expect(await recite(words, slipped, 2, IKHLAS, 'ءَللَااهُصصَمَد')).toEqual(allRight(words));
  });

  it('clears a slip in a word that is written with a silent letter', async () => {
    const words = wordsOf('103:3').slice(0, 5);
    const slipped = 'ءِللَللَذِۦۦنَكَفَرُۥۥوَعَمِلُۥۥ';
    expect((await recite(words, slipped))[2]).not.toBe('right');
    expect(await recite(words, slipped, 2, 'ءَاامَنُۥۥوَعَمِلُصصَاالِحَاات')).toEqual(allRight(words));
  });

  it('is followed from the open page to another surah, from its first word', async () => {
    const { from, heard } = await reciteWithOpen(1, ISTIADHA, 2, SAID_BASMALA, 2, IKHLAS);
    expect(from).toBe('112:1');
    expect(heard('112:1', 4)).toEqual(allRight(wordsOf('112:1')));
    expect(heard('1:2', 1)).toEqual([undefined]);
  });

  it('stays on the open page once its first words were said, and is marked when he slips into a similar ayah', async () => {
    const { from, heard } = await reciteWithOpen(77, HAJJ);
    expect(from).toBe('4:1');
    expect(heard('4:1', 4)).toEqual(['right', 'right', 'right', 'right']);
    expect(heard('4:1', 12)).toContain('wrong');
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
