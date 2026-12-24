import { readFileSync } from 'node:fs';
import { CALIPH_TEXT_KEYS, CALIPH_TEXTS, type CaliphTextKey } from '@shared/scenes/caliphs';
import { sliceSceneText } from '@shared/scenes/sceneSlice';
import type { CaliphReading } from '@shared/hadith/sceneReadings';
import { sahih } from '../../src/lib/knowledge/domains/hadith';

export const caliphExcerptFiles = { nurayn: 'data/history/sources/siyar-alam-al-nubala-risalah/v3/149.md' };

function printed(key: CaliphTextKey): CaliphReading {
  const source = CALIPH_TEXTS[key];
  const text = source.book === 'siyar' ? readFileSync(caliphExcerptFiles.nurayn, 'utf8') : sahih(source.book, source.n).hadith.routes[0].text;
  return { book: source.book, n: source.n, ...sliceSceneText(source, text) };
}

export const buildCaliphTexts = () => Object.fromEntries(CALIPH_TEXT_KEYS.map(key => [key, printed(key)])) as Record<CaliphTextKey, CaliphReading>;
