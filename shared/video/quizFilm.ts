import { num } from '../quran/arabicNumber';
import { plainName } from '../quran/normalize';
import { recited, ticks, type ChoiceQuestion } from '../quiz/choiceKinds';
import { sourceEntries, type QuizSource } from '../quiz/sources';

export type FilmWord = { text: string; quran?: true; muted?: true; marked?: true; br?: true };

export type FilmGap = { at: number; before: string; after: string; box: boolean };

export type QuizFilm = {
  ask: FilmWord[];
  body: FilmWord[];
  choices: FilmWord[][];
  right: number;
  order?: number[];
  tags?: string[];
  gap?: FilmGap;
  source: string[];
  heading?: boolean;
};

export const FILM_FIT = { rowLetters: 34, pairLetters: 14, choices: 4, letterWidth: 0.38 };

export const QUIZ_SAFE = { left: 24, right: 333, top: 86, bottom: 560 };

export const QUIZ_SIZES = { ask: 21, lone: 24, quran: 24, text: 22, smallest: 16, label: 20, labelSmallest: 14, ref: 16, rest: 'وغيرها',
  askLine: 1.75, quranLine: 2, textLine: 1.9, pad: 14, chip: 48, row: 44, gap: 10, think: 30 };

export const letters = (text: string) => plainName(text).replace(/\s+/g, '').length;

const QURAN_QUOTE = /(﴿[^﴾]*﴾)/;
const AYAH_NUMBER = /^[٠-٩]+$/;
const GAP = '…';

const split = (text: string, look: Omit<FilmWord, 'text'> = {}): FilmWord[] =>
  text.split(/(\n)/).flatMap(part => (part === '\n' ? [{ text: '', br: true as const }] : part.split(/\s+/).filter(Boolean).map(text => ({ text, ...look }))));

export const filmWords = (text: string): FilmWord[] => text.split(QURAN_QUOTE).flatMap((run, i) => split(run, i % 2 ? { quran: true } : {}));

const ayahWords = (question: ChoiceQuestion): FilmWord[] => [
  ...(question.quran ?? []).map((text, at): FilmWord => ({ text, quran: true, ...(AYAH_NUMBER.test(text) && { muted: true }), ...(question.marked?.includes(at) && { marked: true }) })),
  ...(question.number !== undefined ? [{ text: num(question.number), quran: true as const, muted: true as const }] : []),
];

const NASAB_LINK = /^(?:بن|بنت|ابن|ابنة)$/;

const names = (text: string): FilmWord[] =>
  split(text).reduce<FilmWord[]>((list, word) => {
    const last = list[list.length - 1];
    if (NASAB_LINK.test(word.text)) return [...list, { text: word.text, muted: true }];
    if (last && !last.muted) return [...list.slice(0, -1), { text: `${last.text} ${word.text}` }];
    return [...list, word];
  }, []);

const nasabWords = (line: { before: string; after: string }): FilmWord[] => [...names(line.before), { text: '؟' }, ...names(line.after)];

function blank(body: FilmWord[], box: boolean): FilmGap | undefined {
  const at = body.flatMap((word, i) => (!word.quran && (box ? word.text === '؟' : word.text.includes(GAP)) ? [i] : []));
  if (at.length !== 1) return undefined;
  const [before, after] = box ? ['', ''] : body[at[0]].text.split(GAP);
  return { at: at[0], before, after, box };
}

export const sourceNames = (sources: QuizSource[]) => [...new Set(sourceEntries(sources).flatMap(entry => entry.fit ?? [entry.line]))].filter(Boolean);

const HEADED = new Set(['SURAH', 'HADITH_NARRATOR']);

export type FilmRefusal = 'kind' | 'choices' | 'long';

export function quizFilm(question: ChoiceQuestion, title: string): QuizFilm | null {
  const made = filmOrRefusal(question, title);
  return typeof made === 'string' ? null : made;
}

export function whyNotFilmed(question: ChoiceQuestion): FilmRefusal | null {
  const made = filmOrRefusal(question, '');
  return typeof made === 'string' ? made : null;
}

function filmOrRefusal(question: ChoiceQuestion, title: string): QuizFilm | FilmRefusal {
  const order = question.order;
  const right = question.choices.findIndex(choice => choice.value === question.correctAnswer);
  if (ticks(question) || recited(question) || question.map || question.ways || question.compare) return 'kind';
  if (!question.choices.length || (!order && right < 0)) return 'kind';
  if (question.choices.length > FILM_FIT.choices) return 'choices';
  if (question.choices.some(choice => letters(choice.labelArabic) > FILM_FIT.rowLetters)) return 'long';
  if (order && question.choices.some(choice => !order.includes(choice.value))) return 'kind';

  const text = question.promptArabic;
  const cut = text.lastIndexOf('\n');
  const about = cut > 0 ? text.slice(0, cut) : '';
  const askLine = cut > 0 ? text.slice(cut + 1) : text;
  const said = question.quran?.length ? ayahWords(question) : question.nasabLine ? nasabWords(question.nasabLine) : question.passage ? filmWords(question.passage) : about ? filmWords(about) : [];
  if (said.length && about && (question.quran?.length || question.passage || question.nasabLine)) return 'kind';
  const whole = !said.length && !order && askLine.includes(GAP);
  const body = whole ? filmWords(askLine) : said;
  const gap = order ? undefined : question.nasabLine ? blank(body, true) : (whole || askLine.includes(`«${GAP}»`)) && !question.quran?.length ? blank(body, false) : undefined;
  if ((question.nasabLine || whole) && !gap) return 'kind';
  const choices = question.choices.map(choice => (question.quranChoices ? split(choice.labelArabic, { quran: true }) : filmWords(choice.labelArabic)));
  const film: QuizFilm = {
    ask: whole ? filmWords(title) : filmWords(askLine),
    body,
    choices,
    right: Math.max(right, 0),
    ...(order && {
      order: question.choices.map(choice => order.indexOf(choice.value)),
      ...(question.choices.every(choice => /^\d+$/.test(choice.value)) && { tags: question.choices.map(choice => num(Number(choice.value))) }),
    }),
    ...(gap && { gap }),
    source: sourceNames(question.sources ?? []),
    ...(HEADED.has(question.family) && body.length && { heading: true }),
  };
  return fits(film) ? film : 'long';
}

export const pairs = (film: QuizFilm) => !film.order && film.choices.every(words => letters(words.map(word => word.text).join(' ')) <= FILM_FIT.pairLetters);

const lines = (words: FilmWord[], size: number, width: number) =>
  words.reduce((count, word) => count + (word.br ? 1 : 0), 0) + Math.ceil((letters(words.map(word => word.text).join(' ')) * size * FILM_FIT.letterWidth) / width);

export function fits(film: QuizFilm) {
  const z = QUIZ_SIZES;
  const width = QUIZ_SAFE.right - QUIZ_SAFE.left;
  const quran = film.body.length > 0 && film.body.every(word => word.quran || word.br);
  const ask = film.body.length ? z.ask : z.lone;
  const count = film.choices.length;
  const chips = film.order ? count * z.row + (count - 1) * z.gap : pairs(film) ? Math.ceil(count / 2) * (z.chip + z.gap) - z.gap : count * (z.row + z.gap) - z.gap;
  const body = film.body.length ? lines(film.body, z.smallest, width - 2 * z.pad) * z.smallest * (quran ? z.quranLine : z.textLine) + 2 * z.pad + 2 * z.gap : 0;
  const height = lines(film.ask, ask, width) * ask * z.askLine + body + chips + 4 * z.gap + z.think;
  return height <= QUIZ_SAFE.bottom - QUIZ_SAFE.top;
}

const judged = new WeakMap<ChoiceQuestion, boolean>();

export function filmable(question: ChoiceQuestion) {
  const known = judged.get(question);
  if (known !== undefined) return known;
  const film = quizFilm(question, '') !== null;
  judged.set(question, film);
  return film;
}
