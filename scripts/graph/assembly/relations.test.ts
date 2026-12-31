import { expect, it } from 'vitest';
import type { Relation } from '../../../src/lib/knowledge/types';
import { consolidateRelations, filterSupport, relationKey } from './relations';

function row(kind:string, ref:string, source='a', target='b'):Relation {
  return {kind,id:ref,source,target,evidence:[ref],qualifiers:[]};
}

it('keeps the original accounts when a reciprocal tie is read in either order',()=>{
  const rows=['ALLIED_WITH','NEAR','DUELLED','MARRIED','SIBLING_OF'].flatMap(kind=>
    [row(kind,'second','b','a'),row(kind,'first')]);
  const result=consolidateRelations(rows);
  expect(result.map(r=>r.kind).sort()).toEqual([...new Set(rows.map(r=>r.kind))].sort());
  for(const edge of result){
    expect(edge.id).toBe(relationKey(row(edge.kind,'first')));
    expect(edge.evidence).toEqual(['first','second']);
  }
  expect(consolidateRelations(rows.toReversed())).toEqual(result);
  expect(consolidateRelations([...result,...rows])).toEqual(result);
  expect(rows[0].source).toBe('b');
});

it('selects accounts independently and preserves disagreement and quote ownership',()=>{
  const rows=['one','two','rejected'].map(ref=>row('PARTICIPATED_IN',ref));
  for(const r of rows)r.qualifiers.push({id:r.id,predicate:'said',value:r.id,evidence:r.evidence});
  rows.push(row('ABSENT_FROM','three'));
  const selected=filterSupport(consolidateRelations(rows),ref=>ref!=='rejected');
  expect(selected).toEqual(consolidateRelations(rows.filter(r=>r.id!=='rejected')));
  expect(selected.find(r=>r.kind==='PARTICIPATED_IN')).toMatchObject({evidence:['one','two'],qualifiers:[
    {value:'one',evidence:['one']},{value:'two',evidence:['two']},
  ]});
  expect(selected.find(r=>r.kind==='ABSENT_FROM')?.evidence).toEqual(['three']);
  expect(filterSupport(selected,()=>false)).toEqual([]);
});

it('preserves directed roles, distinct events and reversed chronology',()=>{
  for(const kind of ['CHILD_OF','BEFORE','PATERNAL_COUSIN','MAWLA_OF','AFFILIATED_WITH']){
    const rows=[row(kind,'a'),row(kind,'b','b','a'),row(kind,'c','a','c')];
    expect(new Set(consolidateRelations(rows).map(r=>r.id)).size).toBe(rows.length);
  }
});

it('rejects an unrelated qualifier and conflicting readings of one qualifier ID',()=>{
  const first=row('DUELLED','first');
  first.qualifiers.push({id:'occurrence',predicate:'said',value:'one',evidence:first.evidence});
  expect(()=>consolidateRelations([{...first,evidence:['other']}])).toThrow(/Unbound/);
  const other=structuredClone(first);
  other.qualifiers[0].value='two';
  expect(()=>consolidateRelations([first,other])).toThrow(/Conflicting/);
});
