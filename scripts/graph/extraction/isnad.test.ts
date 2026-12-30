import { reportId } from '../../../shared/graphIds';
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect,it,vi } from 'vitest';
import * as basis from './narratorBasis';
import { writers } from '../writers';
import { openPackage,packageGraph,verify } from '../assembly/package';
import { isnad,reviewKey,type RouteInput } from './isnad';
import * as reviews from '../../../src/lib/model/review';
import * as reports from '../../../src/lib/knowledge/domains/hadith';

it('requires current reviews and keeps parallel routes and disputed alternatives separate',async()=>{
  const root=mkdtempSync(join(tmpdir(),'routes-'));
  const report=reportId('bukhari',1);
  const record={volume:1,pages:[1],shamela:1,text:'حدثنا أ عن ب',isnadEnd:'حدثنا أ عن ب'.length,
    chain:[{name:'أ',mode:'حدثنا'},{name:'ب',mode:'عن'}]};
  const fixture={id:report,source:{hash:'stamp'},edition:{edition:'test'},hadith:{routes:[record,record]}};
  const rows:reviews.ReviewRecord[]=[];
  const inputs:RouteInput[]=[0,1].map(route=>({report,route,sourceHash:'stamp',edition:'test',record,state:'COMPLETE',gaps:[],
    identifications:['a','b'].map(person=>[{person,basis:{unit:'fixture',span:'p1',quote:person,pageHash:'test'},status:'REVIEWED',review:route+person}])}));
  const sign=()=>inputs.forEach(input=>input.identifications.forEach((g,i)=>g.forEach(c=>rows.push({
    record:c.review!,revision:reviewKey(input,i,c.person),reviewer:'fixture',qualification:'fixture',date:'2026-12-19'}))));
  try {
    vi.spyOn(basis,'narratorBasis').mockReturnValue(b=>b.quote!=='missing');
    vi.spyOn(reviews,'loadReviews').mockReturnValue(rows);
    vi.spyOn(reports,'sahih').mockReturnValue(fixture as unknown as ReturnType<typeof reports.sahih>);
    expect(isnad(inputs).relations).toEqual([]);
    sign();
    expect(()=>isnad([inputs[0],inputs[0]])).toThrow(/duplicate route/);
    const graph=isnad(inputs);
    expect(graph.relations).toHaveLength(inputs.length);
    expect(graph.relations.every(e=>e.source==='["PERSON","a"]' && e.target==='["PERSON","b"]')).toBe(true);
    await packageGraph(root,graph,writers);
    for (const writer of writers) verify(graph,openPackage(root,writer,'research').graph);
    const changed=structuredClone(graph);
    changed.relations[0].source=changed.relations[0].target;
    expect(()=>verify(changed)).toThrow();
    const leak={...graph,target:'prod' as const};
    expect(()=>verify(leak)).toThrow();
    const first=inputs[0];
    first.gaps=[1];
    sign();
    expect(isnad([first]).relations).toEqual([]);
    first.gaps=[];
    first.identifications[1][0].status='DISPUTED';
    first.identifications[1].push({...first.identifications[1][0],person:'c',review:'alternate'});
    expect(isnad([first]).relations).toEqual([]);
    sign();
    const disputed=isnad([first]);
    expect(disputed.relations).toHaveLength(first.identifications[1].length);
    expect(disputed.witnesses!.every(w=>'isnad' in w.payload && w.payload.disputed)).toBe(true);
    const conflict=structuredClone(inputs);
    conflict.forEach(r=>r.segments={1:'shared'});
    expect(()=>isnad(conflict)).toThrow(/conflicting segment/);
    first.identifications[1][0].basis.quote='missing';
    sign();
    expect(isnad([first]).relations).toEqual([]);
    first.identifications[1][0].basis.quote='b';
    first.record={...record,text:'حدثنا أ قال ب'};
    sign();
    expect(isnad([first]).relations).toEqual([]);
  } finally {vi.restoreAllMocks();rmSync(root,{recursive:true,force:true});}
});

it('round-trips a separate empty view when no identifications have reviews',async()=>{
  const root=mkdtempSync(join(tmpdir(),'no-reviews-'));
  try {
    const graph=isnad([]);
    await packageGraph(root,graph,writers);
    for (const writer of writers) verify(graph,openPackage(root,writer,'research').graph);
  } finally {rmSync(root,{recursive:true,force:true});}
});
