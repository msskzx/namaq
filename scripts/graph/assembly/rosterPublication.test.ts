import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { corpus } from './corpus';
import { eventIndex, eventRosters } from './events';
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

it('restores a casualty when the only account placing them with an opponent is withdrawn',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(f=>f.assertions.some(a=>a.predicate==='KILLED_IN'&&a.status==='PROPOSED'))!;
  const {graph}=corpus(folders,[file]);
  const casualty=graph.relations.find(e=>e.kind==='KILLED_IN')!;
  const ref=casualty.evidence[0];
  const record=graph.evidence.find(r=>r.evidence.id===ref)!;
  const opponent=structuredClone(record);
  opponent.evidence.id='opponent';
  opponent.evidence.assertion.id='opponent';
  opponent.evidence.assertion.predicate='PARTICIPATED_IN';
  opponent.evidence.assertion.value={object:'battle',with:'unknown-side'};
  graph.evidence=[record,opponent];
  graph.relations=[{...casualty,evidence:[ref]}, {...casualty,id:'opponent',kind:'PARTICIPATED_IN',evidence:['opponent'],qualifiers:[]}];
  const event=casualty.target;
  expect(eventRosters(graph).get(event)).toBeUndefined();
  graph.events=[{event,roster:[],years:[],moments:[]}];
  const people=new Set([casualty.source]);
  const result=rosterPublication(graph,people,{target:'preview',publications:[{id:'approved',record:ref,revision:record.hash}]});
  expect(result.reader.roster(event)).toMatchObject([{person:casualty.source,killed:true,edges:[casualty.id]}]);
});
