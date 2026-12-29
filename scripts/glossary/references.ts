import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { eventFiles } from '../../src/lib/catalog/loadCatalog';
import type { Definition } from '../../src/lib/glossary/schema';
import { filesIn } from '../build/manifest';

function storyReferences(path:string, add:(id:string)=>void) {
  const source = ts.createSourceFile(path,readFileSync(path,'utf8'),ts.ScriptTarget.Latest);
  function visit(node:ts.Node) {
    if (ts.isPropertyAssignment(node)) {
      const key = node.name.getText(source);
      const value = node.initializer;
      if (key === 'source' && ts.isObjectLiteralExpression(value) && value.properties.some(p=>p.name?.getText(source)==='hadith')) add('TOLD_IN');
      if (key === 'speaker' && ts.isObjectLiteralExpression(value) && value.properties.some(p=>p.name?.getText(source)==='person')) add('SPEAKS_IN');
      if (key === 'kind' && ts.isStringLiteral(value)) {
        if (value.text === 'RECITED') add('RECITED_IN');
        if (value.text === 'REVEALED_ABOUT') add('REVEALED_ABOUT_EVENT');
      }
      if (key === 'about') add('REVEALED_ABOUT');
    }
    ts.forEachChild(node,visit);
  }
  visit(source);
}

export function predicateSources(paths = [...['data/works','data/graph'].flatMap(filesIn),...eventFiles()]) {
  const sources = new Map<string,Set<string>>();
  for (const path of paths) {
    const add = (predicate:string, source = path) => {
      const files = sources.get(predicate) ?? new Set<string>();
      files.add(source);
      sources.set(predicate,files);
    };
    if (path.startsWith('data/entities/events/') && path.endsWith('.ts')) storyReferences(path,add);
    if (!path.endsWith('.json')) continue;
    JSON.parse(readFileSync(path,'utf8'), (key,value) => {
      if (path.endsWith('/event-readings.json') && value?.length) {
        if (key === 'events') add('TOLD_IN');
        if (key === 'roles') add('INVOLVED_IN');
        if (key === 'verses') add('REVEALED_ABOUT_EVENT');
      }
      if (path.endsWith('/event-roles.json') && value?.role) {
        add('INVOLVED_IN');
        add('INVOLVED_IN','data/entities/events/'+value.event+'.ts');
      }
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
      if (path.endsWith('/siyar-events.json')) {
        if (key === 'type') add('event.type');
        if (key === 'expedition') add('event.kind');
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
