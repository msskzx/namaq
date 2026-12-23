import type { PhraseOccurrence } from '../phraseTrees';
import type { Group } from './types';
import { differenceWordsOf, quotedExample } from './examples';
export type Stored = Omit<Group, 'text' | 'tree' | 'examples'> & { tree: Omit<Group['tree'], 'text'> };

export function groupText(records:Stored[],words:Map<string,string[]>){
const textAt = ({ key, start, end }: PhraseOccurrence) => words.get(key)!.slice(start, Math.max(end, start + 1)).join(' ');

return records.map(group => {
  const text = textAt(group.tree.occurrences[0]);
  const examples = Object.fromEntries(group.tags.flatMap(tag => { const quoted = quotedExample(group, tag); return quoted ? [[tag, quoted]] : []; }));
  const citations = group.citations.map(citation => ({ ...citation, examples: { ...Object.fromEntries(citation.tags.flatMap(tag => examples[tag] ? [[tag, examples[tag]]] : [])), ...citation.examples } }));
  return { ...group, text, tree: { ...group.tree, text }, citations, examples, words: differenceWordsOf(group, (key, index) => words.get(key)?.[index]) };
});
}
