import { expect,it } from 'vitest';
import { loadRegistry } from '../../src/lib/glossary/registry';
import { readGraphGlossary } from './graphGlossary';
import { diff,graphChanges } from './diff';
import { predicateSources,validateReferences } from './references';

const {entries,values} = loadRegistry();

it('separates a label edit from a new reading, a definition revision and a classification',()=>{
  const next = structuredClone(entries);
  next.find(d=>d.id==='name.full')!.label+=' آخر';
  next.find(d=>d.id==='event.type')!.revision++;
  const prompt = next.find(d=>d.id==='prompt.title');
  if (prompt?.kind!=='vocabulary') throw Error('missing prompt');
  prompt.exclude.push('fixture');
  const sources = new Map([['name.laqab',new Set(['source'])],['title',new Set(['title file'])]]);
  const result = diff(entries,next,values,{...values,'place.type':['fixture']},sources);
  expect(result).toMatchObject({display:['name.full'],extraction:['prompt.title'],meaning:[],
    controlled:['place.type'],revisions:['event.type'],removed:[],reading:['event.type','name.laqab','place.type']});
  expect(result.impact.find(d=>d.predicate==='name.laqab')).toMatchObject({sources:['source','title file'],outputs:expect.arrayContaining(['reading checklist'])});
});

it('blocks removal of an assertion predicate even after its prompts are removed',()=>{
  const next = entries.filter(d=>d.id!=='CHILD_OF' && !(d.kind==='vocabulary' && d.predicate==='CHILD_OF'));
  expect(diff(entries,next).removed).toContain('CHILD_OF');
  expect(()=>validateReferences(next,new Map([['CHILD_OF',new Set(['saved.json'])]]))).toThrow(/CHILD_OF.*saved.json/);
});

it('tracks coordinates implied by saved map pins',()=>{
  const sources = predicateSources(['data/graph/readings/place-excerpts.json']);
  expect(()=>validateReferences(entries.filter(d=>d.id!=='latitude'),sources)).toThrow(/latitude.*place-excerpts/);
});

it('tracks names inferred from accepted person readings in both saved formats',()=>{
  const people = 'data/graph/readings/person-readings.json';
  const batch = 'data/graph/readings/siyar-v4-16-25.json';
  const sources = predicateSources([people,batch]);
  for (const predicate of ['name.full','name.kunya']) {
    expect(sources.get(predicate)).toEqual(new Set([people,batch]));
  }
  expect(sources.get('name.variant')).toContain(people);
});

it('reports implicit event and catalog links and blocks removal of their predicates',()=>{
  const events = 'data/graph/readings/event-readings.json';
  const sources = predicateSources();
  const next = entries.filter(d=>d.id!=='TOLD_IN' && !(d.kind==='vocabulary' && d.predicate==='TOLD_IN'));
  const impact = diff(entries,next,values,values,sources).impact.find(d=>d.predicate==='TOLD_IN');
  expect(impact?.sources).toContain(events);
  expect(()=>validateReferences(next,sources)).toThrow(/TOLD_IN/);
  for (const id of ['TOLD_IN','RECITED_IN','SPEAKS_IN','INVOLVED_IN','REVEALED_ABOUT','REVEALED_ABOUT_EVENT']) {
    expect([...sources.get(id)??[]]).toContainEqual(expect.stringMatching(/^data\/entities\/events\/.*\.ts$/));
  }
  for (const id of ['INVOLVED_IN','REVEALED_ABOUT_EVENT']) expect(sources.get(id)).toContain(events);
});

it('shows graph-only changes with both definitions, including direction and fact role',()=>{
  const before=readGraphGlossary();
  const after=structuredClone(before);
  after.kinds.EVENT.types.GHAZWAH+=' آخر';
  after.facts.NAME.label+=' آخر';
  delete after.relations.SENT;
  after.relations.COMMANDED.to=['GROUP'];
  after.source['event.type'].role='expedition';
  after.relationSources.example={kind:'COMMANDED',reverse:true};
  after.kindSources.example='REPORT';
  const changed=graphChanges(before,after);
  for(const [section,id] of [['kinds','EVENT'],['facts','NAME'],['relations','SENT'],['relations','COMMANDED'],
    ['source','event.type'],['relationSources','example'],['kindSources','example']]){
    const oldRows:Record<string,unknown>=before[section as keyof typeof before];
    const newRows:Record<string,unknown>=after[section as keyof typeof after];
    expect(changed).toContainEqual({section,id,before:oldRows[id]??null,after:newRows[id]??null});
  }
  expect(graphChanges(before,structuredClone(before))).toEqual([]);
});
