import { readFileSync } from 'node:fs';
import type { Definition } from '../../src/lib/glossary/schema';
import { filesIn } from '../build/manifest';

export function predicateSources(paths = ['data/works','data/graph'].flatMap(filesIn)) {
  const sources = new Map<string,Set<string>>();
  for (const path of paths) {
    if (!path.endsWith('.json')) continue;
    const add = (predicate:string) => {
      const files = sources.get(predicate) ?? new Set<string>();
      files.add(path);
      sources.set(predicate,files);
    };
    JSON.parse(readFileSync(path,'utf8'), (key,value) => {
      if (key === 'predicate' && typeof value === 'string') add(value);
      if ((path.endsWith('/person-readings.json') || path.endsWith('/siyar-v4-16-25.json')) && value?.status === 'accepted') {
        add('name.full');
        add('name.kunya');
        if (value.reportedVariant) add('name.variant');
        if (value.laqab) add('name.laqab');
      }
      if (path.endsWith('/place-excerpts.json')) {
        if (key === 'name') add('name.full');
        if (key === 'at') { add('latitude'); add('longitude'); }
      }
      if (path.endsWith('/place-readings.json')) {
        if (key === 'type') add('place.type');
        if (key === 'description') add('location.description');
        if (key === 'variants' && value.length) add('name.variant');
        if (key === 'pins' && Object.keys(value).length) add('location.precision');
        if (key === 'name' || key === 'mentions') add('name.full');
      }
      if (path.endsWith('/siyar-events.json') && key === 'type') add('event.type');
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
