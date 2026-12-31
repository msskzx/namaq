import { filterSupport } from './relations';
import { publicationInput } from './researchReadings';
import { validateProjection } from './projection';
import { deepStrictEqual as equal,ok } from 'node:assert';
import { namePools } from './namePools';
import { quranPools } from './quranPools';
import { chainQuiz } from './chainQuiz';
import { lineagePools } from './lineagePools';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { select,type Policy } from '../../../src/lib/knowledge/publication';
import { eventPublication } from './eventPublication';
import { bookPools,dictionaryPools } from './bookPools';
import { battleQuiz } from './battleQuiz';
import { historyPublication,historyWitnesses } from './historyPublication';
import { referencePublication } from './referencePublication';
import { reportLinks } from './reportLinks';
import { rosterPublication } from './rosterPublication';
import { recitationQuiz,revelationQuiz,sequenceQuiz } from './siraQuiz';
import { storyLinks } from './storyLinks';
import { storyPublication } from './storyPublication';
import { virtueQuiz } from './virtueQuiz';
import { virtuePublication } from './virtuePublication';
import type { Graph } from './records';

export function selectPreview(research:Graph){
  const graph=publicationInput(research);
  validateProjection(graph);
  const selection=readerSelection(graph,previewDecisions(graph));
  return {source:graph,selection,subset:previewSubset(graph,selection)};
}

function previewDecisions(graph:Graph){
  const seen=new Set<string>();
  const policy:Policy={target:'preview',publications:[]};
  function add(rows:{record:string;revision:string}[]){
    for(const {record,revision} of rows){
      if(seen.has(record))continue;
      seen.add(record);
      policy.publications.push({id:keyOf('rehearsal',record),record,revision});
    }
  }
  const initial=storyPublication(graph,policy);
  add(initial.revisions);
  add(initial.books.revisions);
  add(referencePublication(graph,initial.books,policy).revisions);
  add(graph.evidence.map(r=>({record:r.evidence.id,revision:r.hash})));
  const stories=storyPublication(graph,policy);
  add(historyWitnesses(graph,stories).map(r=>({record:r.id,revision:r.hash})));
  const history=historyPublication(graph,stories,policy);
  add(history.revisions);
  add(history.passageRevisions);
  const people=eligiblePeople(history);
  add(rosterPublication(graph,people,policy).revisions);
  const claims=new Set(graph.evidence.map(r=>r.evidence.id));
  add(eventPublication(graph,stories,people,claims,policy).revisions);
  add(virtuePublication(history,stories.books,policy).revisions);
  add(reportLinks(graph,stories,people,policy).revisions);
  add(storyLinks(graph,stories,new Set([...people,...stories.books.destinations.keys()]),policy).revisions);
  return policy;
}

function eligiblePeople(history:ReturnType<typeof historyPublication>){
  return new Set([...history.reader.people].filter(([,p])=>!p.attributedOnly).map(([id])=>id));
}

export type { readerSelection };

function readerSelection(graph:Graph,policy:Policy){
  const stories=storyPublication(graph,policy);
  const history=historyPublication(graph,stories,policy);
  const references=referencePublication(graph,stories.books,policy);
  const virtues=virtuePublication(history,stories.books,policy);
  const people=eligiblePeople(history);
  const roster=rosterPublication(graph,people,policy);
  const endpoints=new Set([...people,...stories.books.destinations.keys()]);
  const links=storyLinks(graph,stories,endpoints,policy);
  const {reader}=history;
  const subjects=revelationQuiz(stories,links,reader,references);
  const quiz=[...sequenceQuiz(stories.reader),...recitationQuiz(stories,links),
    ...subjects.questions,...battleQuiz(reader)];
  const additional=reportLinks(graph,stories,people,policy);
  const edges=new Set([
    ...additional.edges.map(e=>e.id),
    ...[...stories.reader.byEvent.values()].flat().map(e=>e.id),
    ...[...links.reader.outgoing.values()].flat().map(e=>e.id),
    ...[...reader.people.keys()].flatMap(id=>reader.links(id).map(e=>e.id)),
    ...reader.battlePlaces.map(p=>p.edge),
    ...reader.placeTies.map(r=>r.id),
    ...graph.events!.flatMap(e=>roster.reader.links(e.event).map(r=>r.id)),
  ]);
  const claims=new Set(select(graph.evidence.map(e=>e.evidence),policy).selected.map(e=>e.evidence.id));
  const events=eventPublication(graph,stories,people,claims,policy);
  for(const r of events.links)edges.add(r.id);
  const visible=new Set([...endpoints,...references.destinations.keys()]);
  const revealed=new Set([...reader.places.keys(),...events.events.keys()]);
  for(const edge of graph.relations){
    if(edge.kind==='HAS_READING'&&visible.has(edge.source)&&visible.has(edge.target))edges.add(edge.id);
  }
  for(const edge of filterSupport(graph.relations,id=>claims.has(id))){
    const revelation=edge.kind==='REVEALED_AT'||edge.kind==='REVEALED_DURING'||edge.kind==='REVEALED_ABOUT';
    if(!visible.has(edge.source))continue;

    const subject=(edge.kind==='ABOUT_AYAH'||edge.kind==='REVEALED_ABOUT')&&visible.has(edge.target);
    if(subject||revelation&&revealed.has(edge.target))edges.add(edge.id);
  }
  return {quran:quranPools(graph,stories.books),names:namePools(reader),chain:chainQuiz(stories.books),lexicon:dictionaryPools(graph,references),lineage:lineagePools(reader),praise:virtueQuiz(reader,virtues,()=>0.42),additional,pools:bookPools(graph,stories.books),stories,history,claims,events,references,virtues,roster,links,quiz,held:subjects.held,edges};
}

function previewSubset(graph:Graph,result:ReturnType<typeof readerSelection>){
  const {history:{reader},stories,references,roster,virtues,edges}=result;
  ok(stories.target==='preview'&&!stories.books.excluded.length&&!references.excluded.length);
  ok(!stories.excluded.length&&!stories.missing.length&&!roster.held.length&&!result.links.held.length);
  const visible=new Set([...stories.books.destinations.keys(),...references.destinations.keys(),...reader.people.keys(),...reader.places.keys(),...result.events.events.keys()]);
  const events=new Set(stories.reader.stories.map(s=>s.event));
  const placements=new Set(reader.timeline.map(t=>t.event));
  const allowed=new Set(virtues.rows.map(v=>v.ref));
  const reports=new Set(stories.reader.stories.flatMap(s=>s.reports.map(r=>r.witness)));
  const catalog=new Map<string,Set<string>>();
  function attach(id:string,ref:string){
    if(!catalog.has(id))catalog.set(id,new Set());
    catalog.get(id)!.add(ref);
  }
  for(const edge of result.additional.edges)for(const ref of edge.evidence)attach(edge.id,ref);
  for(const group of result.links.reader.outgoing.values())for(const edge of group){
    for(const {detail,witness} of edge.proofs)attach(edge.id,'verse' in detail?witness:keyOf('canonical',detail.id));
  }
  const relations=filterSupport(graph.relations.filter(r=>edges.has(r.id)),(ref,edge)=>
    edge.kind==='HAS_READING'||result.claims.has(ref)||result.events.supports.has(ref)||
    edge.kind==='TOLD_IN'&&reports.has(ref)||!!catalog.get(edge.id)?.has(ref));
  equal(relations.length,edges.size);
  for(const r of relations){
    ok(visible.has(r.source),r.source);
    ok(visible.has(r.target),r.target);
  }
  const eventRows=graph.events!.filter(e=>result.events.events.has(e.event))
    .map(({event,when})=>({event,roster:roster.reader.roster(event),years:reader.yearAccounts.get(event)??[],
      moments:result.events.moments.get(event)?.map(m=>m.moment)??[],...when&&placements.has(event)&&{when}}));
  for(const row of eventRows)visible.add(row.event);
  const refs=new Set(relations.flatMap(r=>[...r.evidence,...r.qualifiers.flatMap(f=>f.evidence)]));
  for(const id of reports)refs.add(id);
  const entities=graph.entities.filter(e=>visible.has(e.id)).map(e=>{
    const facts=e.kind==='PERSON'?reader.people.get(e.id)!.facts.filter(f=>f.predicate!=='VIRTUE'||f.evidence.every(id=>allowed.has(id))):
      e.kind==='EVENT'?result.events.events.get(e.id)??[]:e.facts;
    for(const f of facts)for(const ref of f.evidence)refs.add(ref);
    const eligible=e.attestations.filter(ref=>refs.has(ref)||result.claims.has(ref)||result.events.supports.has(ref)||
      stories.books.destinations.get(e.id)?.id===ref||references.destinations.get(e.id)?.id===ref);
    if(!eligible.length)throw Error('missing selected attestation '+e.id);
    const [first,...rest]=eligible;
    return {...e,facts,attestations:[first,...rest] as const};
  });
  equal(entities.length,visible.size);
  for(const e of entities)for(const ref of e.attestations)refs.add(ref);
  const witnesses=graph.witnesses!.filter(w=>refs.has(w.id));
  const evidence=graph.evidence.filter(r=>refs.has(r.evidence.id));
  equal(witnesses.length+evidence.length,refs.size);
  return {...graph,target:'preview' as const,entities,relations,witnesses,evidence,
    events:eventRows,stories:graph.stories!.filter(s=>events.has(s.event))};
}
