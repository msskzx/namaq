import { z } from 'zod';
import type { Definition } from '../../src/lib/glossary/schema';

export const term = z.string().trim().min(1).max(80).refine(v => v.toUpperCase() !== 'OTHER' && !/[\r\n]/.test(v));
const dictionary = z.record(z.string(), z.array(term));
export type Vocabulary = z.infer<typeof dictionary>;
export const normalizedTerm = (value:string) => value.normalize('NFC').trim().replace(/\s+/gu,' ');
export const valueKey = (predicate:string, value:string) =>
  JSON.stringify([predicate,normalizedTerm(value).toUpperCase()]);

export function controlledValues(entries: Definition[], input: unknown) {
  const values = dictionary.parse(input);
  const known = new Map<string,string>();
  const allowed = new Map<string,string[]>();
  for (const [predicate, terms] of Object.entries(values)) {
    const property = entries.find(d => d.id === predicate);
    if (property?.kind !== 'property' || property.shape !== 'classified' || property.projectsTo)
      throw new Error('uncontrolled property '+predicate);
    allowed.set(predicate, property.from);
    for (const value of terms) {
      const key = valueKey(predicate,value);
      if (known.has(key)) throw new Error('duplicate vocabulary value '+key);
      known.set(key,value);
    }
  }
  return {values,known,allowed};
}
