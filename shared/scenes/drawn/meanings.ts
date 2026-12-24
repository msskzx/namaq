import { passage, type Passage } from '../../bookText';
import { gharibOfWord } from '../../quran/gharib';
import { gharibOfAyah, mufradatOfAyah } from '../../quran/wordBooks';
import type { DrawnPage, DrawnScene } from './index';

export type PlacedMeaning = { key: string; word: number; phrase: string; says: Passage; page: number; id: number };

export function drawnMeanings(scene: DrawnScene, page: DrawnPage): PlacedMeaning[] {
  return page.meanings.map(({ ayah, word, phrase, meaning }) => {
    const key = `${scene.surah}:${ayah}`;
    const entries = gharibOfAyah(key);
    for (const entry of [...gharibOfWord(entries, word), ...entries]) {
      if (entry.text.includes(meaning)) return { key, word, phrase, says: passage('gharib', entry.at, meaning, true), page: entry.page, id: entry.id };
    }
    for (const article of mufradatOfAyah(key).filter(each => each.words.includes(word))) {
      if (article[4].includes(meaning)) return { key, word, phrase, says: passage('mufradat', article.at, meaning, true), page: article[1], id: article[3] };
    }
    throw new Error(`«${meaning}» for «${phrase}» (${key}) is in neither book`);
  });
}
