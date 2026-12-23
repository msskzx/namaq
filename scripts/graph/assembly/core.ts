import { checkGenerated } from '../../glossary/generate';
import { ofBattle } from '../../../src/lib/model/types';
import names from '../../../data/graph/vocabulary/title-names.json';
import { modelReferences } from '../extraction/modelReferences';
import { eventLinks } from '../extraction/eventLinks';
import { validated } from '../../../src/lib/knowledge/snapshot';
import { historyRecords } from '../../../src/lib/knowledge/domains/history';
import { peopleRecords } from '../../../src/lib/knowledge/domains/people';
import { recoverEvidence,readAnnotations } from '../extraction/historyRecovery';
import { corpus } from './corpus';
import { library } from './library';
import { canonical,ordered,type Graph } from './records';

export function combine(original:Graph,books:Graph):Graph {
  if (original.target!=='research' || books.target!=='research') throw new Error('research only');
  const entities=new Map(original.entities.map(e=>[e.id,e]));
  const witnesses=new Map(original.witnesses?.map(w=>[w.id,w]));
  for (const w of books.witnesses??[]) {
    const prior=witnesses.get(w.id);
    if (prior && canonical(prior)!==canonical(w)) throw new Error('witness conflict '+w.id);
    witnesses.set(w.id,w);
  }
  for (const e of books.entities) {
    const prior=entities.get(e.id);
    if (!prior) entities.set(e.id,e);
    else {
      const addingPlace=e.kind==='PLACE' && !prior.facts.length;
      if (prior.kind!==e.kind || (!addingPlace && e.facts.some(f=>!f.id.startsWith('["mention-fact",')))) throw new Error('entity conflict '+e.id);
      const [first,...rest]=prior.attestations;
      const distinct=new Set([...rest,...e.attestations]);
      distinct.delete(first);
      entities.set(e.id,{...prior,facts:[...prior.facts,...e.facts],attestations:[first,...distinct]});
    }
  }
  return ordered({...original,projection:'integrated',entities:[...entities.values()],witnesses:[...witnesses.values()],
    relations:[...original.relations,...books.relations],evidence:[...original.evidence,...books.evidence]});
}

export function append(graph:Graph,added:Awaited<ReturnType<typeof recoverEvidence>>) {
  const records=[...added.values()];
  const people=peopleRecords(records.filter(r=>r.evidence.assertion.predicate==='CHILD_OF'));
  const attendance=historyRecords(records.filter(r=>ofBattle(r.evidence.assertion.predicate)));
  const delta=combine({schema:1,projection:'people',target:'research',...people},
    {schema:1,projection:'attendance',target:'research',...attendance});
  if (delta.relations.length!==added.size) throw new Error('unsupported addition');
  return combine(graph,delta);
}

export async function initialGraph() {
  checkGenerated();
  const {graph:prior,excluded,folders}=await validated(folders=>({
    ...corpus(folders,folders.flatMap(f=>f.units)),folders,
  }),{...modelReferences(),titles:Object.keys(names)});
  const {graph:books,held}=library();
  const events=eventLinks();
  const graph=combine(combine(prior,books),events);
  return {graph,folders,excluded,held};
}

export async function buildHistory(){
  const {graph,folders}=await initialGraph();
  return append(graph,await recoverEvidence(folders,readAnnotations()));
}
