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

it('uses the printed month and day rather than accepting a conflicting number',()=>{
  const folders=loadModel('.');
  const source=folders.flatMap(f=>f.units).find(file=>file.assertions.some(a=>a.predicate==='event.year'))!;
  const year=source.assertions.find(a=>a.predicate==='event.year')!;
  const evidence=resolveEvidence({unit:source.unit.id,assertion:year.id,predicate:year.predicate},unitLookup(folders));
  for(const [predicate,text,parsed] of [['event.month','رمضان',9],['event.day','العاشر',10]] as const){
    const quote=evidence.citations.find(c=>c.unit===source.unit.id)!;
    quote.rendered=text;
    evidence.assertion.predicate=predicate;
    evidence.assertion.value={spans:[quote.selector.id],parsed};
    expect(historyRecords([{evidence}]).entities[0].facts[0].value).toBe(parsed);
    evidence.assertion.value.parsed+=1;
    expect(()=>historyRecords([{evidence}])).toThrow(/event value/);
  }
});
