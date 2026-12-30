import { fates } from '../../model/types';
import { expect,it } from 'vitest';
import { loadModel } from '../../model/load';
import { resolveEvidence } from '../evidence';
import { unitLookup } from '../../model/review';
import { historyRecords,historyRefs,location } from './history';

it('keeps attendance separate from absence and rejects place lookalikes',()=>{
  const folders = loadModel('.');
  const lookup = unitLookup(folders);
  const refs = historyRefs(folders);
  for (const kind of ['PARTICIPATED_IN','ABSENT_FROM']) {
    const ref = refs.find(r=>r.predicate===kind)!;
    const evidence = resolveEvidence(ref,lookup);
    const graph = historyRecords([{evidence}]);
    expect(graph.relations.map(r=>r.kind)).toEqual([kind]);
    expect(graph.entities.map(e=>e.kind)).toEqual(['PERSON','EVENT']);
    evidence.object!.identification!.event = undefined;
    expect(()=>historyRecords([{evidence}])).toThrow();
  }
  expect(location({slug:'badr',place:{value:'badr-well',claims:'legacy-unreviewed'}},[])).toBeUndefined();
});

it('allows an expedition type as an action without changing its value',()=>{
  const folders=loadModel('.');
  const file=folders.flatMap(f=>f.units).find(f=>f.assertions.some(a=>a.role==='expedition'))!;
  const a=file.assertions.find(a=>a.role==='expedition')!;
  const evidence=resolveEvidence({unit:file.unit.id,assertion:a.id,predicate:a.predicate},unitLookup(folders));
  evidence.assertion.role='action';
  expect(historyRecords([{evidence}]).entities[0].facts[0].value).toBe('classified' in a.value && a.value.classified);
});

it('uses the printed month and day rather than accepting a conflicting number',()=>{
  const folders=loadModel('.');
  const source=folders.flatMap(f=>f.units).find(file=>file.assertions.some(a=>a.predicate==='EVENT_DATE'))!;
  const year=source.assertions.find(a=>a.predicate==='EVENT_DATE')!;
  const evidence=resolveEvidence({unit:source.unit.id,assertion:year.id,predicate:year.predicate},unitLookup(folders));
  for(const [role,text,parsed] of [['month','رمضان',9],['day','العاشر',10]] as const){
    const quote=evidence.citations.find(c=>c.unit===source.unit.id)!;
    quote.rendered=text;
    evidence.assertion.role=role;
    evidence.assertion.value={spans:[quote.selector.id],parsed};
    expect(historyRecords([{evidence}]).entities[0].facts[0].value).toBe(parsed);
    evidence.assertion.value.parsed+=1;
    expect(()=>historyRecords([{evidence}])).toThrow(/event value/);
  }
});

it('keeps the printed outcome, excuse and side on the assertion that cites them',()=>{
  const folders=loadModel('.');
  const lookup=unitLookup(folders);
  const seen=new Set<string>();
  for(const ref of historyRefs(folders)){
    const file=lookup(ref.unit)!.file;
    const a=file.assertions.find(a=>a.id===ref.assertion)!;
    if(a.status==='REJECTED'||!('object' in a.value))continue;
    const {said,with:beside}=a.value;
    if(!said&&!beside)continue;
    const evidence=resolveEvidence(ref,lookup);
    const [edge]=historyRecords([{evidence}]).relations;
    const [fact]=edge.qualifiers;
    expect(edge.kind).toBe(a.predicate);
    expect(fact.evidence).toEqual([evidence.id]);
    expect(fact.predicate).toBe(said?'said':'with');
    expect(fact.value).toBe(said?file.spans.find(s=>s.id===said)!.exact:file.mentions.find(m=>m.id===beside)!.exact);
    seen.add(a.predicate);
    if(said)evidence.citations=[];
    else evidence.mentions=[];
    expect(()=>historyRecords([{evidence}])).toThrow(/missing .* evidence/);
  }
  for(const kind of [...fates,'PARTICIPATED_IN','ABSENT_FROM'])expect(seen.has(kind)).toBe(true);
});
