import { expect,it } from 'vitest';
import rows from '../../../data/graph/readings/history-links.json';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { historyLinks,verifyHistoryLinks } from './historyLinks';
import { graphAnswer } from '../evaluation/readerComparison';
import { sourceGraph } from '../evaluation/sourceCoverage';
import { combine } from '../assembly/core';
import type { Graph } from '../assembly/records';

const ids=new Set(rows.flatMap(r=>[keyOf('EVENT',r.event),keyOf('PERSON',r.person)]));
const base:Graph={schema:1,target:'research',projection:'integrated',relations:[],evidence:[],
  entities:[...ids].map(id=>({id,kind:JSON.parse(id)[0],facts:[],attestations:[id]}))};

it('keeps source-bound roles separate from attendance and rejects a reassigned edge',()=>{
  const graph=combine(base,historyLinks(base));
  expect(verifyHistoryLinks(graph).relations).toEqual([]);
  for(const scope of ['sahih','siyar'] as const){
    const scoped=sourceGraph(graph,scope);
    const expected=rows.filter(r=>Array.isArray(r.passages)===(scope==='siyar'));
    expect(expected.length).toBeGreaterThan(0);
    expect(scoped.relations.flatMap(e=>e.evidence)).toHaveLength(expected.length);
    expect(scoped.relations).toHaveLength(new Set(expected.map(r=>keyOf(r.predicate,r.person,r.event))).size);
    for(const r of expected)expect(scoped.relations).toContainEqual(expect.objectContaining({
      kind:r.predicate,source:keyOf('PERSON',r.person),target:keyOf('EVENT',r.event)
    }));
  }
  const role=rows.find(r=>r.predicate==='INVOLVED_IN')!;
  const attendance=rows.find(r=>r.predicate==='PARTICIPATED_IN')!;
  for(const [r,kind] of [[role,'roles'],[attendance,'attendance']] as const){
    expect(graphAnswer(graph,{kind,person:r.person,event:r.event})).toMatchObject([{role:expect.any(String)}]);
  }
  expect(graphAnswer(graph,{kind:'attendance',person:role.person,event:role.event})).toEqual([]);
  graph.relations[0].source=graph.relations[0].target;
  expect(()=>verifyHistoryLinks(graph)).toThrow(/history link mismatch/);
});

it('fails closed on a stale passage, absent endpoint or duplicate selection',()=>{
  const row=rows.find(r=>Array.isArray(r.passages))!;
  if(!Array.isArray(row.passages))throw Error('missing Siyar passages');
  const [first]=row.passages;
  expect(()=>historyLinks(base,[{...row,passages:[{...first,hash:'changed'}]}])).toThrow(/passage/);
  expect(()=>historyLinks({...base,entities:[]},[row])).toThrow(/endpoints/);
  expect(()=>historyLinks(base,[row,row])).toThrow(/duplicate/);
});

it('keeps the qualification and its passages when a report gives conflicting names or attendance',()=>{
  const attributed=rows.filter(r=>r.criterion==='attributed');
  expect(attributed.length).toBeGreaterThan(0);
  const graph=combine(base,historyLinks(base,attributed));
  for(const row of attributed){
    const {person,event}=row;
    const passages=Array.isArray(row.passages)
      ?row.passages.map(({anchor})=>expect.objectContaining({anchor,passage:expect.stringMatching(/\S/)}))
      :[expect.objectContaining({passage:row.passages.entry??expect.stringMatching(/\S/)})];
    expect(graphAnswer(graph,{kind:'roles',person,event})).toContainEqual(expect.objectContaining({
      criterion:'attributed',role:row.basis,passages
    }));
    expect(()=>historyLinks(base,[{...row,predicate:'PARTICIPATED_IN'}])).toThrow(/attendance/);
  }
});

it('rejects a partial roster name and stale chapter or report text',()=>{
  const selections=rows.filter(r=>!Array.isArray(r.passages));
  expect(selections.some(r=>'entry' in r.passages)).toBe(true);
  expect(selections.some(r=>'route' in r.passages)).toBe(true);
  for(const row of selections){
    const ref=row.passages;
    expect(()=>historyLinks(base,[{...row,passages:{...ref,hash:'0'.repeat(64)}}])).toThrow(/passage/);
    if('entry' in ref&&ref.entry){
      const entry=ref.entry.split(' ')[0];
      expect(()=>historyLinks(base,[{...row,passages:{...ref,entry}}])).toThrow(/roster entry/);
    }
  }
});

it('retains independent attendance assertions and derives disagreement within the selected sources',()=>{
  const graph=combine(base,historyLinks(base));
  const denials=rows.filter(r=>r.predicate==='ABSENT_FROM');
  expect(denials.length).toBeGreaterThan(0);
  for(const {person,event} of denials){
    const query={kind:'attendance',person,event};
    const claims=rows.filter(r=>r.person===person&&r.event===event&&r.predicate!=='INVOLVED_IN');
    for(const scope of ['all','sahih','siyar'] as const){
      const scoped=scope==='all'?graph:sourceGraph(graph,scope);
      const expected=claims.filter(r=>scope==='all'||Array.isArray(r.passages)===(scope==='siyar'));
      const answers=graphAnswer(scoped,query);
      expect(answers).toHaveLength(expected.length);
      const mixed=new Set(expected.map(r=>r.predicate)).size>1;
      for(const r of expected){
        expect(answers).toContainEqual(expect.objectContaining({kind:r.predicate,role:r.basis,
          quotes:expect.arrayContaining([expect.objectContaining({passage:expect.stringMatching(/\S/)})]),
          ...mixed?{conflicting:true}:{}}));
      }
      if(!mixed)expect(answers).not.toContainEqual(expect.objectContaining({conflicting:true}));
    }
  }
});

it('uses witnessed attendance for rosters and keeps contradictory absences visible',()=>{
  const graph=combine(base,historyLinks(base));
  const roster=[...new Set(rows.map(r=>r.event))].flatMap(event=>graphAnswer(graph,{kind:'roster',event}));
  const present=rows.filter(r=>r.predicate==='PARTICIPATED_IN');
  const pairs=new Set(present.map(r=>keyOf(r.event,r.person)));
  expect(pairs.size).toBeGreaterThan(0);
  expect(roster).toHaveLength(pairs.size);
  for(const {person,event} of present){
    const disputed=rows.some(r=>r.person===person&&r.event===event&&r.predicate==='ABSENT_FROM');
    expect(roster).toContainEqual(expect.objectContaining({event,agent:person,disputed:Number(disputed),killed:0}));
  }
  expect(()=>graphAnswer({...graph,witnesses:[]},{kind:'roster'})).toThrow(/missing roster assertion/);
});
