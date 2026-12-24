import { passage, type Passage } from '../../bookText';
import { wholeReading } from '../../hadith/sceneReadings';
import type { HadithPage, HadithScene } from './index';

const kept = new Map<string, { text: string; words: RegExpExecArray[] }>();

export function hadithWords({ id, book, hadith }: HadithScene) {
  const held = kept.get(id);
  if (held) return held;
  const text = wholeReading(book, hadith), read = { text, words: [...text.matchAll(/\S+/g)] };
  kept.set(id, read);
  return read;
}

export function hadithPassage(scene: HadithScene, { words: [from, until] }: HadithPage): Passage {
  const { text, words } = hadithWords(scene), last = words[until - 1];
  return passage(scene.book, scene.hadith, text.slice(words[from].index, last.index + last[0].length), true);
}
