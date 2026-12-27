import { passage, type Passage } from '../../bookText';
import type { QuizSource } from '../../quiz/sources';
import { MUKHTAR_BOOK, MUKHTAR_EDITION } from '../../lexicon/mukhtar';
import type { BookMeaning, BookPage, BookScene } from './index';
import { BOOKS } from './surah';

type Text = (scene: BookScene) => string;
const kept = new Map<string, { text: string; words: RegExpExecArray[] }>();

export const routesText = (routes: readonly { text: string }[]) => routes.map(route => route.text).join(' ');

export function sceneWords(scene: BookScene, textOf: Text) {
  const held = kept.get(scene.id);
  if (held) return held;
  const text = textOf(scene), read = { text, words: [...text.matchAll(/\S+/g)] };
  kept.set(scene.id, read);
  return read;
}

function between(scene: BookScene, from: number, until: number, textOf: Text): string {
  const { text, words } = sceneWords(scene, textOf), last = words[until - 1];
  return text.slice(words[from].index, last.index + last[0].length);
}

const cutWords = (scene: BookScene, from: number, until: number, textOf: Text): Passage =>
  passage(scene.book, scene.book === 'siyar' ? scene.printed[0] : scene.hadith, between(scene, from, until, textOf), true);

export const scenePassage = (scene: BookScene, { words: [from, until] }: BookPage, textOf: Text) => cutWords(scene, from, until, textOf);

export function toldPassages(scene: BookScene, { words: [from, until], isnad }: BookPage, textOf: Text): { isnad?: Passage; words?: Passage } {
  const told = from + isnad;
  return { ...(isnad ? { isnad: cutWords(scene, from, told, textOf) } : {}), ...(told < until ? { words: cutWords(scene, told, until, textOf) } : {}) };
}

const EXPLAINERS = {
  wahhaj: { book: 'الكوكب الوهاج للهرري', edition: 'دار المنهاج' },
  fath: BOOKS.fath,
  siyar: { book: 'سير أعلام النبلاء', author: 'الذهبي' },
  mukhtar: { book: MUKHTAR_BOOK, edition: MUKHTAR_EDITION },
};
export type Explainer = keyof typeof EXPLAINERS;
export const bookMeanings = (scene: BookScene, page: BookPage) => (page.meanings ?? []).map(({ phrase, meaning, book }) => ({
  phrase: passage(scene.book, scene.book === 'siyar' ? scene.printed[0] : scene.hadith, phrase, true), says: passage(book, -1, meaning, true),
}));
export const bookMeaningSources = (scene: BookScene): QuizSource[] => scene.pages.flatMap(page => page.meanings ?? []).map(({ book, at, url }: BookMeaning) => ({ ...EXPLAINERS[book], at, url }));

export function cutAfter(scene: BookScene, page: BookPage): boolean {
  const next = scene.pages[scene.pages.indexOf(page) + 1];
  return next ? next.words[0] !== page.words[1] : !scene.whole;
}

export function shownText(scene: BookScene, textOf: Text): string {
  return scene.pages.map((page, i) => between(scene, page.words[0], page.words[1], textOf) + (i < scene.pages.length - 1 && cutAfter(scene, page) ? ' …' : '')).join(' ');
}
