import { readFileSync } from 'node:fs';
import type { Definition } from '../../src/lib/glossary/schema';
import { filesIn } from '../build/manifest';

export function predicateSources(paths = ['data/works','data/graph'].flatMap(filesIn)) {
  const sources = new Map<string,Set<string>>();
  for (const path of paths) {
    if (!path.endsWith('.json')) continue;
    JSON.parse(readFileSync(path,'utf8'), (key,value) => {
      if (key === 'predicate' && typeof value === 'string') {
        const files = sources.get(value) ?? new Set<string>();
        files.add(path);
        sources.set(value,files);
      }
      return value;
    });
  }
  return sources;
}

export function validateReferences(entries: Definition[], sources = predicateSources()) {
  const predicates = new Set(entries.filter(d => 'order' in d).map(d => d.id));
  for (const [id,files] of sources) {
    if (!predicates.has(id)) throw new Error('unknown predicate '+id+' in '+[...files].join(', '));
  }
}
