import { bookEntity } from './projection';
import { expect,it } from 'vitest';
import { sahih } from '../../../src/lib/knowledge/domains/hadith';
import { ayahIndex,canonicalAyah } from '../../../src/lib/knowledge/domains/quran';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Policy } from '../../../src/lib/knowledge/publication';
import { catalogLayer } from '../extraction/catalogStories';
import { savedStories } from '../extraction/savedStories';
import { canonical,digest } from './records';
import { storyIndex } from './stories';
import { recitationQuiz,revelationQuiz,sequenceQuiz } from './siraQuiz';
import { reportLinks } from './reportLinks';
import { storyLinks } from './storyLinks';
import { storyPublication } from './storyPublication';

it('keeps attribution with the selected report and withdraws incomplete ranges in both directions',()=>{
  const readings=savedStories();
  const known=new Set(readings.filter(p=>!('pages' in p)).map(p=>p.report));
  for(const p of readings)for(const v of p.verses){
    const [s,a]=v.from.split(':').map(Number);
    for(let n=a;n<=Number(v.to.split(':')[1]);n++)known.add(keyOf('AYAH',s+':'+n));
  }
  const index=ayahIndex();
  for(const [address] of index)known.add(keyOf('AYAH',address));
  const graph=catalogLayer(readings,known);
  graph.stories=storyIndex(readings);
  for(const id of known){
    const [kind,address,n]=JSON.parse(id);
    const payload=kind==='AYAH'?canonicalAyah(index,address):sahih(address,Number(n));
    const ref=keyOf('canonical',id);
    graph.witnesses!.push({id:ref,payload,hash:digest(canonical(payload))});
    graph.entities.push(bookEntity(payload,ref));
  }
  const visible=new Set(graph.entities.map(e=>e.id));
  const subjects=new Map(graph.relations.filter(r=>r.kind==='REVEALED_ABOUT'&&!visible.has(r.target))
    .map(r=>[r.target,r.evidence]));
  for(const [id,attestations] of subjects)graph.entities.push({id,kind:'PERSON',attestations,facts:[]});
  const preview=(rows:{record:string;revision:string}[]):Policy=>({target:'preview',
    publications:rows.map(({record,revision})=>({id:keyOf('test',record),record,revision}))});
  const empty=storyPublication(graph,preview([]));
  const stories=storyPublication(graph,preview([...empty.revisions,...empty.books.revisions]));
  const extra=reportLinks(graph,stories,visible,preview([]));
  expect(extra.edges).toEqual([]);
  expect(extra.revisions.length).toBeGreaterThan(0);
  const citations=reportLinks(graph,stories,visible,preview(extra.revisions));
  const reference=citations.edges.find(r=>r.kind==='TOLD_IN')!;
  expect(reference).toBeDefined();
  expect(stories.reader.byEvent.get(reference.source)?.some(r=>r.target===reference.target)).toBeFalsy();
  for(const edge of citations.edges){
    const original=graph.relations.find(r=>r.id===edge.id)!;
    expect(edge.evidence.length).toBeGreaterThan(0);
    expect(edge.evidence.every(ref=>original.evidence.includes(ref))).toBe(true);
  }
  const withoutBook=storyPublication(graph,preview([...empty.revisions,...empty.books.revisions]
    .filter(r=>r.record!==keyOf('canonical',reference.target))));
  const missing=reportLinks(graph,withoutBook,visible,preview(extra.revisions));
  expect(missing.edges.some(e=>e.evidence.some(ref=>reference.evidence.includes(ref))||e.target===reference.target)).toBe(false);
  const pending=storyLinks(graph,stories,visible,preview([]));
  expect(pending.reader.outgoing.size).toBe(0);
  const policy=preview(pending.revisions);
  const result=storyLinks(graph,stories,visible,policy);
  const unverified=revelationQuiz(stories,result,{people:new Map()});
  expect(unverified.questions).toEqual([]);
  expect(unverified.held.length).toBeGreaterThan(0);
  expect(unverified.held.every(row=>row.reason==='missing eligible person')).toBe(true);
  const sequences=sequenceQuiz(stories.reader);
  expect(sequences.length).toBeGreaterThan(0);
  expect(sequenceQuiz(empty.reader)).toEqual([]);
  const links=[...result.reader.outgoing.values()].flat();
  expect(links.length).toBeGreaterThan(0);
  for(const link of links)expect(result.reader.incoming.get(link.target)).toContain(link);
  const about=links.filter(e=>e.kind==='REVEALED_ABOUT');
  expect(about.every(e=>JSON.parse(e.source)[0]==='AYAH')).toBe(true);
  expect(new Set(about.map(e=>JSON.parse(e.target)[0]))).toEqual(new Set(['PERSON','EVENT']));
  const speaker=links.find(e=>e.kind==='SPEAKS_IN'&&e.proofs.some(p=>'commentary' in p.detail&&p.detail.commentary))!;
  const personOff=new Set(visible);
  personOff.delete(speaker.source);
  const hidden=storyLinks(graph,stories,personOff,policy);
  expect(hidden.reader.outgoing.has(speaker.source)).toBe(false);
  expect(hidden.reader.incoming.get(speaker.target)?.some(e=>e.source===speaker.source)).toBeFalsy();
  const range=links.find(e=>e.kind==='RECITED_IN'&&e.proofs.some(p=>'verse' in p.detail&&'others' in p.detail.verse&&p.detail.verse.others?.length))!;
  const related=links.filter(e=>e.kind===range.kind&&e.target===range.target);
  expect(related.length).toBeGreaterThan(1);
  const withoutVerse=storyPublication(graph,preview([...empty.revisions,...empty.books.revisions.filter(r=>r.record!==keyOf('canonical',range.source))]));
  expect(withoutVerse.books.destinations.has(range.source)).toBe(false);
  const withdrawn=storyLinks(graph,withoutVerse,visible,policy);
  expect(result.reader.verseInputs.some(p=>p.event===range.target&&p.verse.kind==='RECITED')).toBe(true);
  expect(withdrawn.reader.verseInputs.some(p=>p.event===range.target&&p.verse.kind==='RECITED')).toBe(false);
  const [,slug]=JSON.parse(range.target);
  const prefix='SIRA:recited:'+slug+':';
  const original=recitationQuiz(stories,result).find(q=>q.key.startsWith(prefix))!;
  expect(original.sources.length).toBeGreaterThan(1);
  expect(original.note.text).toContain('وفي رواية');
  expect(recitationQuiz(withoutVerse,withdrawn).some(q=>q.key.startsWith(prefix))).toBe(false);
  expect(withdrawn.held.some(h=>h.reason==='endpoint unavailable')).toBe(true);
  expect(withdrawn.reader.incoming.get(range.target)?.some(e=>e.kind===range.kind)).toBeFalsy();
  expect(storyLinks(graph,empty,visible,policy).reader.outgoing.size).toBe(0);
  expect(()=>storyLinks(graph,stories,visible,{...policy,target:'prod',reviews:[]})).toThrow(/target/);
});
