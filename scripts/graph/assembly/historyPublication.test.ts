import { bookEntity } from './projection';
import { beforeAll,expect,it } from 'vitest';
import { readFileSync } from 'node:fs';
import { revision } from '../../../src/lib/knowledge/closure';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { sahih } from '../../../src/lib/knowledge/domains/hadith';
import { canonical,digest } from './records';
import { bookPublication } from './bookPublication';
import { virtuePublication } from './virtuePublication';
import { loadModel } from '../../../src/lib/model/load';
import type { Policy } from '../../../src/lib/knowledge/publication';
import { corpus } from './corpus';
import { eventIndex } from './events';
import { isPlaceTie } from '../../../src/lib/model/types';
import { historyPublication,historyWitnesses } from './historyPublication';
import { storyIndex } from './stories';
import { combine } from './core';
import { placeLayer } from '../extraction/places';
import { savedStories } from '../extraction/savedStories';

let research:ReturnType<typeof corpus>['graph'];

beforeAll(()=>{
  const folders=loadModel('.');
  research=corpus(folders,folders.flatMap(f=>f.units)).graph;
});

it('keeps mentions linkable but requires a selected biography subject for a profile',()=>{
  const stories={target:'preview' as const,revisions:[],reader:{stories:[]}};
  const publications=research.evidence.map(({evidence,hash})=>({id:'test-'+evidence.id,record:evidence.id,revision:hash}));
  const {reader}=historyPublication(research,stories,{target:'preview',publications});
  expect(reader.directory.length).toBeGreaterThan(0);
  expect(new Set(reader.directory.map(p=>p.id)).size).toBe(reader.directory.length);
  for(const p of reader.directory){
    expect(p.accounts.some(a=>a.own&&a.unit===p.unit)).toBe(true);
    for(const a of p.accounts){
      const e=reader.source(a.ref).evidence!;
      expect(e.subject.key).toBe(p.id);
      expect(e.assertion.predicate).toBe('NAME');
      expect(a.passages.map(q=>q.selector.id)).toEqual('spans' in e.assertion.value?e.assertion.value.spans:[]);
      expect(a.quotes.every(q=>q.layer==='MAIN')).toBe(true);
    }
  }
  const names=new Set(research.evidence.filter(({evidence:e})=>e.assertion.predicate==='NAME'&&e.subject.mention.role==='SUBJECT').map(r=>r.evidence.id));
  const withdrawn=historyPublication(research,stories,{target:'preview',publications:publications.filter(p=>!names.has(p.record))});
  expect(withdrawn.reader.directory).toEqual([]);
  expect([...withdrawn.reader.people.values()].some(p=>p.facts.some(f=>f.predicate==='NAME'&&f.role==='full')&&p.facts.some(f=>f.predicate==='SEX'))).toBe(true);
});

it('withdraws both directions of a tie and holds a placement if a rival year loses its decision',()=>{
  const graph={...research};
  graph.stories=storyIndex(savedStories());
  graph.events=eventIndex(graph);
  const parent=graph.relations.find(r=>r.kind==='CHILD_OF'&&r.evidence.length>1&&[r.source,r.target].every(id=>
    graph.entities.find(e=>e.id===id)?.facts.some(f=>f.predicate==='NAME'&&f.role==='full')))!;
  const rival=graph.events.find(e=>e.years.some(y=>y.disputed&&y.setAside)&&
    graph.events!.some(s=>s.when&&'event' in s.when&&s.when.event===e.event))!;
  const story=graph.stories.find(s=>graph.events!.some(e=>e.event===s.event&&e.when&&'event' in e.when&&e.when.event===rival.event))!;
  const stories={target:'preview' as const,revisions:[{event:story.event,revision:'test'}],reader:{stories:[story]}};
  const conflicting=graph.events.find(e=>e.years.some(y=>y.disputed&&!y.setAside)&&
    new Set(e.years.filter(y=>!y.setAside).map(y=>y.year)).size>1)!;
  const refs=new Set([...conflicting.years.map(y=>y.ref),...rival.years.map(y=>y.ref),...parent.evidence,...graph.entities
    .filter(e=>e.id===parent.source||e.id===parent.target).flatMap(e=>e.facts.flatMap(f=>f.evidence))]);
  graph.evidence=graph.evidence.filter(r=>refs.has(r.evidence.id));
  const policy:Policy={target:'preview',publications:graph.evidence.map(({evidence,hash})=>({
    id:'test-'+evidence.id,record:evidence.id,revision:hash,
  }))};
  const pending=historyPublication(graph,stories,policy);
  expect(pending.reader.timeline).toEqual([]);
  policy.publications.push({...pending.revisions[0],id:'test-placement'});
  const {reader}=historyPublication(graph,stories,policy);
  expect(reader.yearAccounts.get(conflicting.event)).toEqual(conflicting.years);
  expect(reader.battleYears.has(conflicting.event)).toBe(false);
  const unnamed=structuredClone(graph);
  unnamed.entities.find(e=>e.id===parent.target)!.facts=[{
    id:keyOf('relationship-name',parent.target,'NAME','زيد'),predicate:'NAME',role:'full',value:'زيد',evidence:parent.evidence,
  }];
  const selected=historyPublication(unnamed,stories,{...policy,publications:policy.publications.filter(p=>p.record!==parent.evidence[0])});
  expect(selected.reader.people.get(parent.target)?.facts[0].evidence).toEqual(parent.evidence.slice(1));
  for(const id of [parent.source,parent.target]){
    const links=selected.reader.links(id).filter(l=>l.id===parent.id);
    expect(links.map(l=>l.accounts.map(a=>a.ref))).toEqual([parent.evidence.slice(1)]);
  }
  expect(()=>selected.reader.source(parent.evidence[0])).toThrow(/unselected/);
  const omitted=conflicting.years.find(y=>y.disputed&&!y.setAside)!.ref;
  const partial=historyPublication(graph,stories,{...policy,publications:policy.publications.filter(p=>p.record!==omitted)});
  expect(partial.reader.yearAccounts.has(conflicting.event)).toBe(false);
  expect(partial.reader.battleYears.has(conflicting.event)).toBe(false);
  expect(reader.timeline[0].years).toEqual(rival.years);
  expect(reader.links(parent.source)).toContainEqual(expect.objectContaining({other:parent.target,direction:'outgoing'}));
  expect(reader.links(parent.target)).toContainEqual(expect.objectContaining({other:parent.source,direction:'incoming'}));
  const disputed=rival.years.find(y=>y.disputed)!.ref;
  const withdrawn=historyPublication(graph,stories,{...policy,publications:policy.publications.filter(p=>
    p.record!==disputed&&!parent.evidence.includes(p.record))});
  expect(withdrawn.held).toEqual([story.event]);
  expect(withdrawn.reader.timeline).toEqual([]);
  expect(withdrawn.reader.links(parent.target)).toEqual([]);
  expect(withdrawn.reader.links(parent.source)).toEqual([]);
  expect(()=>withdrawn.reader.source(parent.evidence[0])).toThrow(/unselected/);
  expect(()=>withdrawn.reader.source(disputed)).toThrow(/unselected/);
});

it('selects only undisputed accounts for a pin on a shared location edge',()=>{
  const stories={target:'preview' as const,revisions:[],reader:{stories:[]}};
  const graph=combine(research,placeLayer());
  const edge=graph.relations.find(r=>r.kind==='HAPPENED_AT')!;
  const {evidence}=graph.evidence.find(r=>r.evidence.id===edge.evidence[0])!;
  const disputed=structuredClone(evidence);
  disputed.id='disputed-location';
  disputed.assertion.status='DISPUTED';
  const hash=revision(disputed);
  graph.evidence.push({evidence:disputed,hash});
  edge.evidence=[disputed.id,evidence.id];
  const publications=[...historyWitnesses(graph,stories),{id:disputed.id,hash}]
    .map(({id,hash})=>({id,record:id,revision:hash}));
  const pins=()=>historyPublication(graph,stories,{target:'preview',publications}).reader.battlePlaces.filter(p=>p.edge===edge.id);
  expect(pins()).toEqual([]);
  publications.push({id:evidence.id,record:evidence.id,revision:revision(evidence)});
  expect(pins().map(p=>p.refs)).toEqual([[evidence.id]]);
  expect(edge.evidence).toContain(disputed.id);
});

it('keeps every tie to a place, and withdraws one whose statement loses its decision',()=>{
  const stories={target:'preview' as const,revisions:[],reader:{stories:[]}};
  const graph=combine(research,placeLayer());
  const ties=graph.relations.filter(r=>isPlaceTie(r.kind));
  expect(ties.length).toBeGreaterThan(0);
  const publications=[...graph.evidence.map(({evidence,hash})=>({record:evidence.id,revision:hash})),
    ...historyWitnesses(graph,stories).map(({id,hash})=>({record:id,revision:hash}))].map(r=>({...r,id:'test-'+r.record}));
  const {reader}=historyPublication(graph,stories,{target:'preview',publications});
  expect(reader.placeTies.map(r=>r.id)).toEqual(ties.map(r=>r.id));
  const lost=ties[0].evidence[0];
  const without=historyPublication(graph,stories,{target:'preview',publications:publications.filter(p=>p.record!==lost)});
  expect(without.reader.placeTies.map(r=>r.id)).toEqual(ties.filter(r=>!r.evidence.includes(lost)).map(r=>r.id));
});

it('withdraws a virtue when its selected Sahih wording loses publication',()=>{
  const decisions=JSON.parse(readFileSync('data/graph/decisions/virtueSahih.json','utf8')).sayings;
  const {evidence}=research.evidence.find(({evidence:e})=>e.assertion.predicate==='VIRTUE'&&decisions[e.unit.id+'#'+e.assertion.id])!;
  const {book,n}=decisions[evidence.unit.id+'#'+evidence.assertion.id];
  const payload=sahih(book,n);
  const id=keyOf('canonical',payload.id);
  const witness={id,payload,hash:digest(canonical(payload))};
  const graph={...research,entities:[...research.entities.filter(e=>e.id!==payload.id),
    bookEntity(payload,id)],witnesses:[witness],
    evidence:research.evidence.filter(r=>r.evidence.subject.key===evidence.subject.key)};
  const stories={target:'preview' as const,revisions:[],reader:{stories:[]}};
  const policy:Policy={target:'preview',publications:graph.evidence.map(r=>({id:'test-'+r.evidence.id,record:r.evidence.id,revision:r.hash}))};
  const history=historyPublication(graph,stories,policy);
  const withBook=bookPublication(graph,{...policy,publications:[{id:'test-report',record:id,revision:witness.hash}]});
  const decisionsForRows=virtuePublication(history,withBook,policy).revisions;
  policy.publications.push(...decisionsForRows.map(r=>({...r,id:'test-'+r.record})));
  const published=virtuePublication(history,withBook,policy);
  expect(published.rows.find(r=>r.ref===evidence.id)?.sahih[0].ref).toBe(id);
  const withdrawn=virtuePublication(history,bookPublication(graph,policy),policy);
  expect(withdrawn.rows.some(r=>r.ref===evidence.id)).toBe(false);
  expect(withdrawn.held).toContainEqual({id:evidence.id,reason:'requires selected Sahih'});
});
