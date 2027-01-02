import { describe, expect, it } from 'vitest';
import surahs from '../../data/quran/surahs.json';
import { printedPages } from '../quranData';
import { ayahWordsOf, wordsOnly } from '../quranText/ayahWords';
import type { RecitePosition } from '../recite';
import { pageModel } from '../recitePage';
import { createFollower, type Confirm, FORGET_SECONDS, PAUSE_SECONDS, VOWEL_CERTAINTY, type Listen, type WordEvent } from './follower';
import { MAX_FRAMES, SAMPLE_RATE } from './logMel';
import { soundBook } from './place';
import { createRecitation } from './recitation';
import { expectedSounds } from './spoken';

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
  const HAMD = 'ءَلحَمدُلِللَااهِرَببِلعَاالَمِۦۦن';
  const IKHLAS_END = 'وَلَميَكُللَهُۥۥكُفُوَنءَحَد';
  const FALAQ = 'قُلءَعُۥۥذُبِرَببِلفَلَق';
  const MASAD_END = 'فِۦۦجِۦۦدِهَااحَبلُممِممَسَد';
  const KAFIRUN = 'قُليَاااءَييُهَلكَاافِرُۥۥن';
  const NAME_OF_HAJJ = 'سُۥۥرَتُلحَجج';
  const NAME_OF_IKHLAS = 'سُۥۥرَتُلءِخلَااص';
  const NAS_END = 'مِنَلجِننَةِوَننَاااس';
  const spokenAs = (words: string[]) => expectedSounds(words).map(({ letter, vowel }) => `${letter}${vowel ?? ''}`).join('');
  const letters = [...new Set(`${ISTIADHA}${SAID_BASMALA}${IKHLAS}${HAJJ}${IKHLAS_END}${FALAQ}${NAS_END}${MASAD_END}${KAFIRUN}ذَاالِكَلكِتَاابُصفعخضظغزشثجطق`)];
  type Setting = { confirm?: Confirm; hears?: (letter: string, ago: number) => boolean };
  const FRAMES_A_LETTER = 4;
  const FRAMES_A_SECOND = SAMPLE_RATE / 320;
  const pause = (seconds: number) => Array<string>(seconds * FRAMES_A_SECOND / FRAMES_A_LETTER).fill('');
  const book = soundBook(Object.keys(quran).map(key => ({ key, words: wordsOf(key) })));
  const reader = (said: (string | number)[], { confirm, hears = () => true }: Setting = {}) => {
    const spoken = said.flatMap(part => (typeof part === 'number' ? pause(part) : [...part]));
    let from = 0;
    const listen: Listen = async (_, frames) => {
      const out = Math.floor(frames / 2);
      const logprobs = new Float32Array(out * (letters.length + 1)).fill(-Infinity);
      for (let frame = 0; frame < out; frame++) {
        const at = from - out + frame;
        const said = at >= 0 && at % FRAMES_A_LETTER < FRAMES_A_LETTER - 1 ? spoken[at / FRAMES_A_LETTER | 0] : '';
        const letter = said && hears(said, from / FRAMES_A_LETTER - (at / FRAMES_A_LETTER | 0)) ? letters.indexOf(said) : -1;
        logprobs[frame * (letters.length + 1) + letter + 1] = 0;
      }
      return { logprobs, frames: out };
    };
    const follower = createFollower({ listen, symbols: letters, basmala: BASMALA, confirm });
    const chunk = FRAMES_A_LETTER * 320;
    const play = async (onEvents: (events: WordEvent[], at: number) => void) => {
      for (const [at, letter] of [...spoken, ...pause(2)].entries()) {
        from += FRAMES_A_LETTER;
        follower.hear(letter ? hum(chunk / SAMPLE_RATE) : new Float32Array(chunk));
        onEvents(await follower.step(), at);
      }
    };
    return { follower, play };
  };
  const recite = (words: string[], ...said: (string | number)[]) => reciteWith({}, words, ...said);
  const reciteWith = async (setting: Setting, words: string[], ...said: (string | number)[]) => {
    const { follower, play } = reader(said, setting);
    const verdicts: string[] = [];
    follower.follow(words, { fresh: true });
    await play(events => {
      const decided = verdicts.length;
      for (const { word, heard } of events) verdicts[word < 0 ? decided + word : word] = heard;
    });
    return verdicts;
  };
  const reciteFrom = async (start: string, ...said: (string | number)[]) => {
    const { follower, play } = reader(said);
    const pages = printedPages().map((page, at) => pageModel(page, surahs.findLast(row => row.page != null && row.page < at + 1)?.number));
    const pageOf = (key: string) => pages.find(({ order }) => order.includes(key))!;
    let model = pageOf(start);
    let position: RecitePosition = { start, shown: null, words: 0 };
    const verdicts = new Map<string, string>();
    const recitation = createRecitation({ follower, basmala: BASMALA, book: () => book, found: key => {
      model = pageOf(key);
      position = { start: key, shown: null, words: 0 };
    } });
    const follow = () => {
      recitation.goTo(model, position);
      const next = recitation.advance();
      if (!next) return;
      position = next.position;
      if (next.ended) model = pages[pages.indexOf(model) + 1] ?? model;
      follow();
    };
    follow();
    const shownAt = new Map<string, number>();
    await play((events, at) => {
      for (const { key, place, heard } of recitation.said(events)) {
        verdicts.set(`${key}:${place}`, heard);
        if (!shownAt.has(`${key}:${place}`)) shownAt.set(`${key}:${place}`, at);
      }
      follow();
    });
    return { from: position.start, shownAt: (word: string) => shownAt.get(word)!, heard: (ayah: string, words: number) => Array.from({ length: words }, (_, at) => verdicts.get(`${ayah}:${at}`)) };
  };
  const reciteOnly = async (key: string, words: number, ...said: (string | number)[]) => {
    const { follower, play } = reader(said);
    const model = printedPages().map((page, at) => pageModel(page, surahs.findLast(row => row.page != null && row.page < at + 1)?.number)).find(({ order }) => order.includes(key))!;
    const [surah, ayah] = key.split(':').map(Number);
    let position: RecitePosition = { start: key, shown: null, words };
    let ended = false;
    const verdicts: Record<string, string> = {};
    const recitation = createRecitation({ follower, basmala: BASMALA, book: () => book, found: () => { throw new Error('left the ayah'); }, only: { key, before: ayah > 1 ? wordsOf(`${surah}:${ayah - 1}`) : [] } });
    recitation.goTo(model, position);
    await play(events => {
      if (ended) return;
      for (const { key, place, heard } of recitation.said(events)) verdicts[`${key}:${place}`] = heard;
      const next = recitation.advance();
      if (!next) return;
      position = next.position;
      ended = next.ended;
      recitation.goTo(model, position);
    });
    return { ended, heard: wordsOf(key).map((_, place) => verdicts[`${key}:${place}`]) };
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

  it.each([['قل هو الله احد الله', 'right'], ['قل هو الله فسف الله', 'wrong'], ['احد', 'wrong'], ['', 'wrong']])('has a doubtful word judged by the second model, which hears «%s»', async (heardAgain, verdict) => {
    const words = [...wordsOf('112:1'), ...wordsOf('112:2')];
    const asked: number[] = [];
    const confirm: Confirm = async samples => { asked.push(samples.length); return heardAgain; };
    expect(await reciteWith({ confirm }, words, 'قُلهُوَللَااهُفَسف', 'ءَللَااهُصصَمَد')).toEqual(['right', 'right', 'right', verdict, 'right', 'right']);
    expect(asked).toHaveLength(1);
    asked.length = 0;
    await reciteWith({ confirm }, words, IKHLAS, 'ءَللَااهُصصَمَد');
    expect(asked).toEqual([]);
  });

  it.each([
    ['turns red a word whose wrong vowel is heard only after the next word began', (ago: number) => ago > 3, 'wrong'],
    ['leaves a word alone whose wrong vowel was heard only once', (ago: number) => ago === 4, 'right'],
    ['keeps a word red when a later listening misses its vowel', (ago: number) => ago < 6, 'wrong'],
  ])('%s', async (_, heardWhen, verdict) => {
    const hears = (letter: string, ago: number) => letter !== '\u0650' || heardWhen(ago);
    expect(await reciteWith({ hears }, wordsOf('112:1'), 'قُلهُوِللَااهُءَحَد')).toEqual(['right', verdict, 'right', 'right']);
  });

  const wordsTurnedRed = async (words: string[], ...said: (string | number)[]) => {
    const { follower, play } = reader(said);
    const heardSoFar: string[] = [];
    const red = new Set<number>();
    follower.follow(words, { fresh: true });
    await play(events => {
      const decided = heardSoFar.length;
      for (const { word, heard } of events) {
        const at = word < 0 ? decided + word : word;
        heardSoFar[at] = heard;
        if (heard !== 'right') red.add(at);
      }
    });
    return [...red];
  };

  const MARYAM = Array.from({ length: 12 }, (_, at) => wordsOf(`19:${39 + at}`));

  it('has no word left red by the isti\'adha and the basmala said in the middle of a page', async () => {
    const marked = [];
    for (const [at, ayah] of MARYAM.slice(1).entries()) {
      const words = [...MARYAM[at], ...ayah];
      const verdicts = await recite(words, spokenAs(MARYAM[at]), 0.8, ISTIADHA, 0.8, SAID_BASMALA, 0.8, spokenAs(ayah));
      marked.push(...words.filter((_, word) => verdicts[word] !== 'right'));
    }
    expect(marked).toEqual([]);
  });

  it('goes on after ayat that he leaves out, and shows them as skipped', async () => {
    const [first, leftOut, after] = [MARYAM[0], MARYAM[1], MARYAM.slice(2, 4).flat()];
    const skipped = [...allRight(first), ...leftOut.map(() => 'skipped'), ...allRight(after)];
    expect(await recite([...first, ...leftOut, ...after], spokenAs(first), 0.8, spokenAs(after))).toEqual(skipped);
    const fourOut = MARYAM.slice(1, 5).flat();
    const goesOn = MARYAM.slice(5, 7).flat();
    expect((await recite([...first, ...fourOut, ...goesOn], spokenAs(first), 0.8, spokenAs(goesOn))).slice(-goesOn.length)).toEqual(allRight(goesOn));
  });

  it('follows the ayah after one he left out, with every eighth letter misheard', async () => {
    const [first, second, leftOut, after, rest] = MARYAM;
    const misheard = [...spokenAs(after)].map((letter, at) => (at % 8 === 4 ? 'ف' : letter)).join('');
    const verdicts = await recite([...first, ...second, ...leftOut, ...after, ...rest], spokenAs([...first, ...second]), 0.64, misheard, 0.64, spokenAs(rest));
    const from = first.length + second.length + leftOut.length;
    expect(verdicts.slice(from).filter(verdict => verdict === 'skipped' || verdict === 'forgotten')).toEqual([]);
  });

  it('shows an ayah within three seconds of its first letter when nothing of the ayah before it was heard', async () => {
    const waits: number[] = [];
    for (const [at, unheard] of MARYAM.slice(1, -1).entries()) {
      const [first, after] = [MARYAM[at], MARYAM[at + 2]];
      const { follower, play } = reader([spokenAs(first), 4, spokenAs(after)]);
      const words = [...first, ...unheard, ...after];
      const from = first.length + unheard.length;
      const began = spokenAs(first).length + 4 * FRAMES_A_SECOND / FRAMES_A_LETTER;
      let shown = Infinity;
      follower.follow(words, { fresh: true, openings: words.map((_, word) => [0, first.length, from].includes(word)) });
      await play((events, letter) => { if (events.some(({ word, heard }) => word >= from && heard === 'right')) shown = Math.min(shown, letter); });
      waits.push((shown - began) * FRAMES_A_LETTER / FRAMES_A_SECOND);
    }
    expect(Math.max(...waits)).toBeLessThan(3);
  });

  it('clears the ayah he left out when he goes back and says it', async () => {
    const [first, leftOut, after, rest] = ['13:29', '13:31', '13:32', '13:33'].map(wordsOf);
    const words = [...first, ...leftOut, ...after, ...rest];
    expect(await recite(words, spokenAs(first), 0.8, spokenAs(after), 0.8, spokenAs([...leftOut, ...after, ...rest]))).toEqual(allRight(words));
  });

  it('keeps the words he said right when he goes back to the top of the page', async () => {
    const said = MARYAM.slice(0, -1).flat();
    const red = await wordsTurnedRed(MARYAM.flat(), spokenAs(said), 2, spokenAs(MARYAM.flat()));
    expect(red.filter(at => at < said.length)).toEqual([]);
  });

  it('is shown one wrong word when he goes on with another surah, and is followed again when he comes back', async () => {
    const words = [...wordsOf('112:1'), ...wordsOf('112:2')];
    const strayed = [IKHLAS, HAJJ, FALAQ];
    expect(await recite(words, ...strayed)).toEqual([...allRight(wordsOf('112:1')), 'wrong']);
    expect(await recite(words, ...strayed, 'ءَللَااهُصصَمَد')).toEqual(allRight(words));
  });

  it('clears a slip in a word that is written with a silent letter', async () => {
    const words = wordsOf('103:3').slice(0, 5);
    const slipped = 'ءِللَللَذِۦۦنَكَفَرُۥۥوَعَمِلُۥۥ';
    expect((await recite(words, slipped))[2]).not.toBe('right');
    expect(await recite(words, slipped, 2, 'ءَاامَنُۥۥوَعَمِلُصصَاالِحَاات')).toEqual(allRight(words));
  });

  const [LAST_AYAH, ASKED, NEXT_AYAH] = ['72:12', '72:13', '72:14'].map(wordsOf);

  it.each([
    ['says it alone', []],
    ['begins with the isti\'adha', [ISTIADHA]],
    ['begins with the ayah before it', [spokenAs(LAST_AYAH)]],
    ['begins with the last words of the ayah before it', [spokenAs(LAST_AYAH.slice(-4))]],
    ['begins with the isti\'adha and the ayah before it', [ISTIADHA, 0.8, spokenAs(LAST_AYAH)]],
  ])('is right in an ayah asked alone when he %s, and it ends with the last word of the ayah', async (_, before) => {
    expect(await reciteOnly('72:13', 0, ...before, spokenAs(ASKED), spokenAs(NEXT_AYAH))).toEqual({ ended: true, heard: allRight(ASKED) });
  });

  it('is right in the rest of an ayah whether he starts from the first hidden word or from the top of the ayah', async () => {
    const words = wordsOf('112:3');
    const rest = { ended: true, heard: [undefined, undefined, 'right', 'right'] };
    expect(await reciteOnly('112:3', 2, spokenAs(words.slice(2)))).toEqual(rest);
    expect(await reciteOnly('112:3', 2, spokenAs(words))).toEqual(rest);
  });

  it('stays on an ayah asked alone when he recites something else', async () => {
    const { ended, heard } = await reciteOnly('45:19', 0, HAJJ, 4, IKHLAS);
    expect(ended).toBe(false);
    expect(heard).toContain('wrong');
  });

  it('is followed from the open page to another surah, from its first word', async () => {
    const { from, heard } = await reciteFrom('1:1', ISTIADHA, 2, SAID_BASMALA, 2, IKHLAS);
    expect(from).toBe('112:1');
    expect(heard('112:1', 4)).toEqual(allRight(wordsOf('112:1')));
    expect(heard('1:2', 1)).toEqual([undefined]);
  });

  it('is followed again when he returns to an earlier surah after the last word of the page', async () => {
    const { from, heard } = await reciteFrom('114:6', NAS_END, 2, SAID_BASMALA, IKHLAS);
    expect(from).toBe('112:1');
    expect(heard('112:1', 4)).toEqual(allRight(wordsOf('112:1')));
  });

  it('is followed over the turn of a page without a pause', async () => {
    const { heard } = await reciteFrom('111:5', MASAD_END, SAID_BASMALA, IKHLAS);
    expect(heard('111:5', 5)).toEqual(allRight(wordsOf('111:5')));
    expect(heard('112:1', 4)).toEqual(allRight(wordsOf('112:1')));
  });

  it('is followed back to a surah of the page before when it had just turned', async () => {
    const { from, heard } = await reciteFrom('111:5', MASAD_END, FORGET_SECONDS + 3, SAID_BASMALA, KAFIRUN);
    expect(from).toBe('109:1');
    expect(heard('112:1', 4)).not.toContain('forgotten');
    expect(heard('109:1', 3)).toEqual(allRight(wordsOf('109:1')));
  });

  it('is followed into the next surah when he leaves its basmala out', async () => {
    const { heard, shownAt } = await reciteFrom('112:4', IKHLAS_END, FALAQ);
    expect(heard('112:4', 5)).toEqual(allRight(wordsOf('112:4')));
    expect(heard('113:1', 4)).toEqual(allRight(wordsOf('113:1')));
    expect(shownAt('113:1:0')).toBeLessThan(shownAt('113:1:1'));
  });

  it('is shown a word he completed without waiting for the next one or for a pause', async () => {
    const said = 'قُلهُوَ';
    const { follower, play } = reader([said]);
    const shown: number[] = [];
    follower.follow(wordsOf('112:1'), { fresh: true });
    await play((events, at) => { for (const { word } of events) shown[word] ??= at; });
    expect((shown[1] - said.length) * FRAMES_A_LETTER / FRAMES_A_SECOND).toBeLessThan(PAUSE_SECONDS / 2);
  });

  it('is followed to another surah when he chose an ayah and recites something else', async () => {
    const { from, heard } = await reciteFrom('1:2', IKHLAS);
    expect(from).toBe('112:1');
    expect(heard('112:1', 4)).toEqual(allRight(wordsOf('112:1')));
  });

  it.each([['1:2', HAMD], ['111:5', MASAD_END]])('is followed to another surah after the isti\'adha, the basmala or its name, and not after silence alone, having recited %s', async (start, said) => {
    for (const sign of [[ISTIADHA], [SAID_BASMALA], [NAME_OF_HAJJ], [NAME_OF_HAJJ, 2, SAID_BASMALA]]) {
      const { from, heard } = await reciteFrom(start, said, 2, ...sign, 1.6, HAJJ);
      expect(from, String(sign)).toBe('22:1');
      expect(heard('22:1', 9)).toEqual(allRight(wordsOf('22:1')));
    }
    expect((await reciteFrom(start, said, 2, ISTIADHA, FORGET_SECONDS + 3, HAJJ)).from).toBe('22:1');
    expect((await reciteFrom(start, said, 4, HAJJ)).from).not.toBe('22:1');
  });

  it('is followed from the end of al-Kahf to al-Ikhlas when he says its name and the basmala, and does not leave al-Waqi\'ah for a similar ayah', async () => {
    const { from, heard } = await reciteFrom('18:110', spokenAs(wordsOf('18:110')), 1.6, NAME_OF_IKHLAS, 0.64, SAID_BASMALA, 0.64, IKHLAS);
    expect(from).toBe('112:1');
    expect(heard('112:1', 4)).toEqual(allRight(wordsOf('112:1')));
    const slipped = await reciteFrom('56:80', spokenAs(wordsOf('56:80')), 4, spokenAs(wordsOf('69:44')), 0.64, spokenAs(wordsOf('69:45')));
    expect(slipped.from).toBe('56:80');
    expect(slipped.heard('56:81', 4)).toContain('wrong');
  });

  it('stays when he pauses after a turned page and says the last words of the page before again, which also open another ayah', async () => {
    const again = spokenAs(wordsOf('17:104').slice(-7));
    expect((await reciteFrom('1:2', again)).from).toBe('17:5');
    const { from } = await reciteFrom('17:104', spokenAs(wordsOf('17:104')), spokenAs(wordsOf('17:105').slice(0, 4)), 4, again);
    expect(from).toBe('17:104');
  });

  it('stays on the open page once its first words were said, and is marked when he slips into a similar ayah', async () => {
    const { from, heard } = await reciteFrom('4:1', HAJJ);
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
