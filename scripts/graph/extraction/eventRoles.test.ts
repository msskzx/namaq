import { expect,it } from 'vitest';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { additions } from './catalogStories';
import { storySelections } from './hadithStories';
import { eventRoles,readRoles,roleIndex } from './eventRoles';
import { pageSelections } from './pageStories';
import { compareRows,index } from '../evaluation/coverage';
import { graphAnswer } from '../evaluation/readerComparison';
import type { Graph } from '../assembly/records';

it('binds each decision to a selected passage and keeps held mentions out of the graph',async()=>{
  const {events}=await loadCatalog();
  const stories=[...storySelections(events),...pageSelections(events)];
  const decisions=readRoles();
  const reviews=roleIndex(stories,decisions);
  expect([...reviews.values()].flat()).toHaveLength(decisions.length);
  expect(decisions.some(r=>r.hold)).toBe(true);
  const refs=new Set(stories.map(s=>s.report));
  for(const s of stories) for(const v of s.verses) {
    const [surah,start]=v.from.split(':').map(Number);
    for(let n=start;n<=Number(v.to.split(':')[1]);n++) refs.add(JSON.stringify(['AYAH',surah+':'+n]));
  }
  const base:Graph={schema:1,target:'research',projection:'integrated',relations:[],evidence:[],
    entities:[...refs].map(id=>({id,kind:JSON.parse(id)[0],facts:[],attestations:[id]}))};
  const layer=additions(base,stories);
  const before=index(base),after=index(layer);
  for(const hold of ['narrator','incidental'] as const){
    const excluded=decisions.filter(r=>r.hold===hold);
    expect(excluded.length).toBeGreaterThan(0);
    for(const decision of excluded){
      const input=[{source:'event:'+decision.event,target:'person:'+decision.person,t:'IN_EVENT',src:[decision.source]}];
      expect(compareRows('Main links',input,before,before,[])[0].storyCorrection).toBeUndefined();
      const [row]=compareRows('Main links',input,before,after,[]);
      expect(row).toMatchObject({after:false,storyCorrection:hold==='narrator'?'Narration only':'Incidental mention',edges:[]});
      expect(row.modelRole).toBeUndefined();
      const story=stories.find(s=>reviews.get(s.id)?.includes(decision))!;
      if(hold==='narrator'&&'chainText' in story&&story.chainText)expect(row.review?.passage).toContain(story.chainText);
    }
  }
  const roles=new Map(layer.relations.filter(e=>e.kind==='INVOLVED_IN').map(e=>[[e.source,e.target].join('/'),e]));
  for(const row of decisions) {
    const k=JSON.stringify(['PERSON',row.person])+'/'+JSON.stringify(['EVENT',row.event]);
    expect(roles.has(k)).toBe(!!row.role);
  }
  const subjects=layer.witnesses!.filter(w=>'criterion' in w.payload&&['discussed','supplication','asked','answered','followup','contextual','attributed'].includes(w.payload.criterion??''));
  for(const criterion of ['asked','answered','contextual','discussed'])expect(subjects.some(w=>'criterion' in w.payload&&w.payload.criterion===criterion)).toBe(true);
  expect(subjects.some(w=>'mention' in w.payload&&w.payload.mention)).toBe(true);
  for(const {id,payload} of subjects){
    if(!('action' in payload))throw Error('missing role detail');
    const edges=layer.relations.filter(e=>e.evidence.includes(id));
    expect(edges.map(e=>e.kind)).toEqual(['INVOLVED_IN']);
    const story=stories.find(s=>s.id===payload.story)!;
    const decision=reviews.get(story.id)!.find(r=>JSON.stringify(['PERSON',r.person])===payload.person)!;
    const first=story.moments[decision.moment],last=story.moments[decision.through??decision.moment];
    const quote=story.quote.slice(first.start-story.start,last.end-story.start);
    expect(quote.trim()).not.toBe('');
    const result=graphAnswer(layer,{kind:'roles',event:JSON.parse(edges[0].target)[1],person:JSON.parse(payload.person)[1]});
    expect(result).toContainEqual(expect.objectContaining({criterion:payload.criterion,action:payload.action,quote}));
  }
  const untagged=stories.find(s=>reviews.get(s.id)?.some(r=>r.mention))!;
  const named=reviews.get(untagged.id)!.find(r=>r.mention)!;
  expect(()=>roleIndex([untagged],[{...named,mention:'not in the passage'}])).toThrow(/unbound/);
  const story=stories.find(s=>reviews.get(s.id)?.some(r=>r.criterion))!;
  const rows=reviews.get(story.id)!;
  const witness=[...eventRoles(story,rows)][0];
  const accepted=rows.find(r=>r.criterion)!;
  expect([...eventRoles(story,[accepted])][0].criterion).toBe(accepted.criterion);
  expect(()=>roleIndex([story],[{...accepted,role:undefined,hold:'frame'}])).toThrow(/invalid role criterion/);
  const result=graphAnswer(layer,{kind:'roles',event:JSON.parse(story.event)[1],person:JSON.parse(witness.person)[1]});
  expect(result).toContainEqual(expect.objectContaining({action:witness.action,report:story.report,quote:story.quote.slice(witness.start-story.start,witness.end-story.start)}));
  expect(()=>roleIndex([story],[{...rows[0],person:'unmentioned',mention:undefined}])).toThrow(/unbound/);
  expect(()=>roleIndex([story],[rows[0],rows[0]])).toThrow(/invalid/);
});
