import { passage, type Passage } from '../../bookText';
import { gharibOfWord } from '../../quran/gharib';
import { gharibOfAyah, mufradatOfAyah } from '../../quran/wordBooks';
import { sadiText } from '../../quran/quranData';
import { sadiPassages } from '../../quran/tafsirSadiData';
import type { AyatScene, DrawnMeaning, DrawnPage } from './index';

export type WordMeaning = Omit<DrawnMeaning, 'ayah'>;
export type PlacedMeaning = { key: string; word: number; phrase: string; says: Passage; page: number; id: number };

export function placedMeanings(key: string, meanings: WordMeaning[]): PlacedMeaning[] {
  return meanings.map(({ word, phrase, meaning }) => {
    const entries = gharibOfAyah(key);
    const end = word + phrase.split(' ').length;
    for (const entry of [...gharibOfWord(entries, word), ...entries]) {
      if (entry.text.includes(meaning)) return { key, word, phrase, says: passage('gharib', entry.at, meaning, true), page: entry.page, id: entry.id };
    }
    for (const article of mufradatOfAyah(key).filter(each => each.words.some(at => at >= word && at < end))) {
      if (article[4].includes(meaning)) return { key, word, phrase, says: passage('mufradat', article.at, meaning, true), page: article[1], id: article[3] };
    }
    for (const { at } of sadiPassages(key)) {
      const { text, first } = sadiText()[at];
      if (text.includes(meaning)) return { key, word, phrase, says: passage('sadi', at, meaning.replace(/\s+/g, ' '), true), page: first, id: at };
    }
    throw new Error(`«${meaning}» for «${phrase}» (${key}) is in none of the three books`);
  });
}

export const drawnMeanings = (scene: Pick<AyatScene, 'surah'>, page: Pick<DrawnPage, 'meanings'>) => page.meanings.flatMap(({ ayah, ...meaning }) => placedMeanings(`${scene.surah}:${ayah}`, [meaning]));

export function drawnTafsir(scene: AyatScene, { from, explains }: DrawnPage): { words: Passage; page: number } | null {
  if (typeof explains !== 'number') return null;
  const [{ at }] = sadiPassages(`${scene.surah}:${from}`);
  const { text, first } = sadiText()[at];
  const words = text.split('\n')[explains];
  if (!words) throw new Error(`al-Sa'di has no paragraph ${explains} on ${scene.surah}:${from}`);
  return { words: passage('sadi', at, words, true), page: first };
}
