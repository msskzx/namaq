import { expect,it } from 'vitest';
import { eventLinks } from './eventLinks';
import readings from '../../../data/graph/readings/event-readings.json';

it('requires the exact statement, predicate and endpoints even for another report on the same event',()=>{
  const graph=eventLinks();
  verifyEvents(graph);
  expect(graph.relations.length).toBeGreaterThan(0);
  const event=graph.relations.find(r=>r.kind==='REVEALED_ABOUT_EVENT')!;
  const report=graph.relations.find(r=>r.kind==='TOLD_IN'&&r.from===event.to)!;
  const changed=structuredClone(graph);
  const edge=changed.relations.find(r=>r.id===event.id)!;
  edge.evidence=report.evidence;
  expect(()=>verifyEvents(changed)).toThrow(/event evidence mismatch/);
  edge.evidence=event.evidence;
  edge.from=event.to;
  expect(()=>verifyEvents(changed)).toThrow(/event evidence mismatch/);
});

import { verifyEvents } from './eventLinks';
import { graphAnswer } from '../evaluation/readerComparison';
it('keeps event testimony separate from revelation and answers only while the link survives',()=>{
  const graph=eventLinks();
  verifyEvents(graph);
  const verse=graph.relations.find(r=>r.kind==='REVEALED_ABOUT_EVENT')!;
  const query={kind:'story',ayah:JSON.parse(verse.from)[1]};
  expect(graphAnswer(graph,query).length).toBeGreaterThan(0);
  graph.relations=graph.relations.filter(r=>r.from!==verse.from);
  expect(graphAnswer(graph,query)).toEqual([]);
  expect(()=>verifyEvents(graph)).toThrow(/mismatch/);
});

it('rejects substituting a nearby address while retaining the same report quotation',()=>{
  const edited=structuredClone(readings);
  const verse=edited.events.flatMap(e=>e.verses)[0];
  verse.from=verse.to='2:197';
  expect(()=>eventLinks(edited)).toThrow(/unreviewed/);
});

it('keeps reports on the same event separate when the reader asks for a specific verse',()=>{
  const graph=eventLinks();
  for(const edge of graph.relations.filter(e=>e.kind==='REVEALED_ABOUT_EVENT')) {
    const ayah=JSON.parse(edge.from)[1];
    const event=JSON.parse(edge.to)[1];
    const answers=graphAnswer(graph,{kind:'story',ayah,event});
    expect(answers.length).toBeGreaterThan(0);
    for(const answer of answers) expect(answer).toMatchObject({event:edge.to,range:[ayah,ayah]});
    expect(graphAnswer(graph,{kind:'story',ayah,event:'unknown'})).toEqual([]);
  }
});
