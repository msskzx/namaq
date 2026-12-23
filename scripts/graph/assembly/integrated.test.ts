import { expect,it } from 'vitest';
import { combine } from './integrated';
import { bookFixture } from './books';
import { verseRecords } from './library';
import { ayahIndex } from '../../../src/lib/knowledge/domains/quran';
import { verify } from './package';

it('merges common addresses only once and rejects conflicting witnesses',()=>{
  const markers=new Map<string,number[]>();
  const index=ayahIndex(markers);
  const old=bookFixture(index);
  const extra=verseRecords([index.get('1:4')!],markers);
  const graph=combine(old,extra);
  expect(graph.entities.filter(e=>e.kind==='AYAH')).toHaveLength(1);
  expect(graph.witnesses).toHaveLength(8);
  verify(graph,graph);
  expect(()=>combine({...old,target:'prod'},extra)).toThrow(/research/);
  extra.witnesses![0].hash='different';
  expect(()=>combine(old,extra)).toThrow(/conflict/);
});
