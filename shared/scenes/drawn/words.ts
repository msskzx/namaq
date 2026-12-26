import { passage, type Passage } from '../../bookText';
import type { QuizSource } from '../../quiz/sources';
import type { BookMeaning, BookPage, BookScene } from './index';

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

function cutWords(scene: BookScene, from: number, until: number, textOf: Text): Passage {
  const { text, words } = sceneWords(scene, textOf), last = words[until - 1];
  return passage(scene.book, scene.book === 'siyar' ? scene.printed[0] : scene.hadith, text.slice(words[from].index, last.index + last[0].length), true);
}

export const scenePassage = (scene: BookScene, { words: [from, until] }: BookPage, textOf: Text) => cutWords(scene, from, until, textOf);

export function toldPassages(scene: BookScene, { words: [from, until], isnad }: BookPage, textOf: Text): { isnad?: Passage; words?: Passage } {
  const told = from + isnad;
  return { ...(isnad ? { isnad: cutWords(scene, from, told, textOf) } : {}), ...(told < until ? { words: cutWords(scene, told, until, textOf) } : {}) };
}

const WAHHAJ = { book: 'الكوكب الوهاج للهرري', edition: 'دار المنهاج' };
export const bookMeanings = (scene: BookScene, page: BookPage) => (page.meanings ?? []).map(({ phrase, meaning }) => ({
  phrase: passage(scene.book, scene.book === 'siyar' ? scene.printed[0] : scene.hadith, phrase, true), says: passage('wahhaj', -1, meaning, true),
}));
export const bookMeaningSources = (scene: BookScene): QuizSource[] => scene.pages.flatMap(page => page.meanings ?? []).map(({ at, url }: BookMeaning) => ({ ...WAHHAJ, at, url }));

export function shownText(scene: BookScene, textOf: Text): string {
  const { text, words } = sceneWords(scene, textOf), last = words[scene.pages[scene.pages.length - 1].words[1] - 1];
  return text.slice(words[scene.pages[0].words[0]].index, last.index + last[0].length);
}
