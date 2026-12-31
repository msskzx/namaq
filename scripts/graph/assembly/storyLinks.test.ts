import { bookEntity } from './projection';
import { expect,it } from 'vitest';
import { sahih } from '../../../src/lib/knowledge/domains/hadith';
import { ayahIndex,canonicalAyah } from '../../../src/lib/knowledge/domains/quran';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import theIfk from '../../../data/entities/events/the-ifk';
import theShip from '../../../data/entities/events/the-people-of-the-ship';
import theOffal from '../../../data/entities/events/the-camels-offal';
import order from '../../../data/graph/decisions/story-order.json';
import { revision } from '../../../src/lib/knowledge/closure';
import { keyOf,resolveEvidence } from '../../../src/lib/knowledge/evidence';
import type { Policy } from '../../../src/lib/knowledge/publication';
import { catalogLayer } from '../extraction/catalogStories';
import { savedStories,storyReports,storyEvents } from '../extraction/savedStories';
import { canonical,digest } from './records';
import { storyIndex } from './stories';
import { recitationQuiz,revelationQuiz,sequenceQuiz } from './siraQuiz';
import { reportLinks } from './reportLinks';
import { storyLinks } from './storyLinks';
import { storyPublication } from './storyPublication';

function fixture(subset?:ReturnType<typeof storyEvents>){
  const events=subset??storyEvents();
  const readings=savedStories(true,events);
  const known=new Set(readings.filter(p=>!('pages' in p)).map(p=>p.report));
  for(const p of readings)for(const v of p.verses){
    const [s,a]=v.from.split(':').map(Number);
    for(let n=a;n<=Number(v.to.split(':')[1]);n++)known.add(keyOf('AYAH',s+':'+n));
  }
  const index=ayahIndex();
  if(!subset)for(const [address] of index)known.add(keyOf('AYAH',address));
  const graph=catalogLayer(readings,known);
  const reports=storyReports(events);
  graph.stories=storyIndex(readings,subset?order.filter(row=>reports.has(row.slug)):order,reports);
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
  return {graph,stories,visible,preview,empty};
}

it('retains every published assertion beside the catalog and invalidates a verse decision when support changes',()=>{
  const {graph,stories,visible,preview}=fixture([theIfk,theShip,theOffal]);
  const claim=resolveEvidence({unit:'siyar-v5-19-aisha',assertion:'a_a_ifk',predicate:'REVEALED_ABOUT'},unitLookup(loadModel('.')));
  const identities=loadIdentities();
  const people=new Map(graph.entities.filter(e=>e.kind==='PERSON').map(({id})=>{
    const {name,sex}=identities.get(JSON.parse(id)[1])!;
    return [id,{profile:{name,unit:id,number:id,accounts:[]},attributedOnly:false,quizName:undefined,
      facts:sex?[{id,predicate:'SEX',value:sex.value,evidence:[id] as const}]:[]}];
  }));
  const edge=graph.relations.find(r=>r.kind==='REVEALED_ABOUT'&&r.source===claim.subject.key&&r.target===claim.object?.key)!;
  visible.add(edge.target);
  const other=structuredClone(claim);
  other.id='disputed';
  other.assertion.status='DISPUTED';
  graph.evidence=[claim,other].map(evidence=>({evidence,hash:revision(evidence)}));
  edge.evidence=[other.id,...edge.evidence,claim.id];
  const select=(claims:typeof graph.evidence)=>{
    const rows=claims.map(r=>({record:r.evidence.id,revision:r.hash}));
    const pending=storyLinks(graph,stories,visible,preview(rows));
    const policy=preview([...rows,...pending.revisions]);
    const result=storyLinks(graph,stories,visible,policy);
    const input=result.reader.verseInputs.find(p=>p.verse.about===JSON.parse(edge.target)[1]&&p.verse.from===JSON.parse(edge.source)[1])!;
    const quiz=revelationQuiz(stories,result,{people});
    const key='SIRA:revealed:'+JSON.parse(input.event)[1]+':'+input.verse.from;
    return {policy,ids:input.assertions.map(a=>a.id),question:quiz.questions.find(q=>q.key===key),
      held:quiz.held.find(h=>h.key===key)?.reason};
  };
  const both=select(graph.evidence);
  expect(both.ids.sort()).toEqual([claim.id,other.id].sort());
  expect(both.question).toBeUndefined();
  expect(both.held).toBe('missing or disputed report');
  edge.evidence=[claim.id,...edge.evidence.slice(1,-1),other.id];
  expect(storyLinks(graph,stories,visible,both.policy).excluded).toEqual([]);
  const withdrawn=select(graph.evidence.slice(0,1));
  expect(withdrawn.ids).toEqual([claim.id]);
  expect(withdrawn.question?.sources?.map(s=>s.book).sort()).toEqual(['سير أعلام النبلاء','صحيح البخاري'].sort());
  expect(storyLinks(graph,stories,visible,{...both.policy,publications:both.policy.publications.filter(p=>p.record!==other.id)}).excluded.length).toBeGreaterThan(0);
});

it('keeps attribution with the selected report and withdraws incomplete ranges in both directions',()=>{
  const {graph,stories,visible,preview,empty}=fixture();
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
