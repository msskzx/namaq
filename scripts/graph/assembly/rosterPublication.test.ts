import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { corpus } from './corpus';
import { eventIndex } from './events';
import { rosterPublication } from './rosterPublication';

it('retains eligible roster accounts in both directions and holds an unsupported entry',()=>{
  const folders=loadModel('.');
  const {graph}=corpus(folders,folders.flatMap(f=>f.units));
  graph.events=eventIndex(graph);
  const event=graph.events.find(e=>e.roster.some(r=>r.disputed&&r.edges.length>1))!;
  const row=event.roster.find(r=>r.disputed&&r.edges.length>1)!;
  const people=new Set(graph.entities.filter(e=>e.kind==='PERSON').map(e=>e.id));
  const publications=graph.evidence.map(({evidence,hash})=>({id:'test-'+evidence.id,record:evidence.id,revision:hash}));
  const {reader}=rosterPublication(graph,people,{target:'preview',publications});
  expect(reader.roster(event.event)).toContainEqual(row);
  const link=reader.links(row.person).find(l=>l.other===event.event)!;
  expect(reader.links(event.event)).toContainEqual(expect.objectContaining({id:link.id,other:row.person}));
  const lost=link.accounts[0].ref;
  const withdrawn=rosterPublication(graph,people,{target:'preview',publications:publications.filter(p=>p.record!==lost)});
  expect(()=>withdrawn.reader.source(lost)).toThrow(/unselected/);
  const repeated=graph.relations.find(e=>e.kind==='PARTICIPATED_IN'&&e.evidence.length>1&&
    reader.links(e.source).some(l=>l.id===e.id))!;
  const remaining=repeated.evidence.slice(1);
  const partial=rosterPublication(graph,people,{target:'preview',publications:publications.filter(p=>p.record!==repeated.evidence[0])});
  for(const id of [repeated.source,repeated.target]){
    const links=partial.reader.links(id).filter(l=>l.id===repeated.id);
    expect(links.map(l=>l.accounts.map(a=>a.ref))).toEqual([remaining]);
  }
  const all=new Set(reader.links(row.person).filter(l=>l.other===event.event).flatMap(l=>l.accounts.map(a=>a.ref)));
  const none=rosterPublication(graph,people,{target:'preview',publications:publications.filter(p=>!all.has(p.record))});
  expect(none.held.some(h=>h.event===event.event&&h.person===row.person)).toBe(true);
  expect(none.reader.roster(event.event).some(r=>r.person===row.person)).toBe(false);
  expect(none.reader.links(row.person).some(l=>l.other===event.event)).toBe(false);
  expect(none.reader.links(event.event).some(l=>l.other===row.person)).toBe(false);
});
