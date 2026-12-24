import { passage, type Passage } from '../../bookText';
import type { HadithPage, HadithScene } from './index';

type Routes = (book: HadithScene['book'], hadith: number) => { text: string }[];
const kept = new Map<string, { text: string; words: RegExpExecArray[] }>();

export function hadithWords({ id, book, hadith }: HadithScene, routes: Routes) {
  const held = kept.get(id);
  if (held) return held;
  const text = routes(book, hadith).map(route => route.text).join(' '), read = { text, words: [...text.matchAll(/\S+/g)] };
  kept.set(id, read);
  return read;
}

export function hadithPassage(scene: HadithScene, { words: [from, until] }: HadithPage, routes: Routes): Passage {
  const { text, words } = hadithWords(scene, routes), last = words[until - 1];
  return passage(scene.book, scene.hadith, text.slice(words[from].index, last.index + last[0].length), true);
}
