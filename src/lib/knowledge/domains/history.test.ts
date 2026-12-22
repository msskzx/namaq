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
