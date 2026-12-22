import { readFileSync } from 'node:fs';
import { z } from 'zod';

export const vocabularyPath='data/graph/vocabulary/vocabulary.json';
const term=z.string().trim().min(1).max(80).refine(v=>v.toUpperCase()!=='OTHER'&&!/[\r\n]/.test(v));
const dictionary=z.record(z.string(),z.array(term));
export type Vocabulary=z.infer<typeof dictionary>;
export function vocabulary():Vocabulary{
  return dictionary.parse(JSON.parse(readFileSync(vocabularyPath,'utf8')));
}
