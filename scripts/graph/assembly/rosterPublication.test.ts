import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { corpus } from './corpus';
import { eventIndex } from './events';
import { rosterPublication } from './rosterPublication';

it('holds a disputed roster entry in both directions if one supporting report is withdrawn',()=>{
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
  const withdrawn=rosterPublication(graph,people,{target:'preview',publications:publications.filter(p=>p.record!==link.ref)});
  expect(withdrawn.held).toContainEqual({event:event.event,person:row.person,missing:[link.ref]});
  expect(withdrawn.reader.roster(event.event).some(r=>r.person===row.person)).toBe(false);
  expect(withdrawn.reader.links(row.person).some(l=>l.other===event.event)).toBe(false);
  expect(withdrawn.reader.links(event.event).some(l=>l.other===row.person)).toBe(false);
  expect(()=>withdrawn.reader.source(link.ref)).toThrow(/unselected/);
},30000);
