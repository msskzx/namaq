import { projectGraph } from './projection';
import { expect,it } from 'vitest';
import { ayahIndex } from '../../../src/lib/knowledge/domains/quran';
import { tafsir } from '../../../src/lib/knowledge/domains/tafsir';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { verseRecords } from './library';
import { canonical,digest } from './records';
import { bookPublication } from './bookPublication';
import { referencePublication } from './referencePublication';
import type { Policy } from '../../../src/lib/knowledge/publication';

it('holds commentary when a verse in its range loses review, even if the passage stays approved',()=>{
  const markers=new Map<string,number[]>();
  const index=ayahIndex(markers);
  const passage=tafsir(index).find(p=>p.to>p.from)!;
  const verses=Array.from({length:passage.to-passage.from+1},(_,i)=>index.get(passage.surah+':'+(passage.from+i))!);
  const graph=verseRecords(verses,markers);
  const id=keyOf('canonical',passage.id);
  graph.witnesses!.push({id,payload:passage,hash:digest(canonical(passage))});
  graph.entities.push({id:passage.id,kind:'COMMENTARY',facts:[],attestations:[id]});
  const publications=graph.witnesses!.map(w=>({id:'publish-'+w.id,record:w.id,revision:w.hash}));
  const reviews=publications.map(p=>({...p,id:'review-'+p.id,reviewer:'fixture',qualification:'fixture',date:'2026-12-22'}));
  function selected(policy:Policy){
    const projected=projectGraph(graph);
    return referencePublication(projected,bookPublication(projected,policy),policy).destinations;
  }
  expect(selected({target:'prod',publications,reviews}).has(passage.id)).toBe(true);
  const verse=graph.witnesses!.find(w=>'address' in w.payload)!;
  const expired=reviews.map(r=>r.record===verse.id?{...r,revision:'previous'}:r);
  expect(selected({target:'prod',publications,reviews:expired}).has(passage.id)).toBe(false);
  expect(selected({target:'preview',publications:[]}).size).toBe(0);
});
