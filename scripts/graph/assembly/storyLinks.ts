import { keyOf } from '../../../src/lib/knowledge/evidence';
import { select,selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import type { CatalogTurn } from '../../../src/lib/catalog/types';
import type { CatalogStory } from '../extraction/catalogStories';
import type { EventRole } from '../extraction/eventRoles';
import type { Speech } from '../extraction/speech';
import type { Relation } from '../../../src/lib/knowledge/types';
import { canonical,digest,type Graph } from './records';
import type { storyPublication } from './storyPublication';

type Proof=EventRole | (Speech & {turnText:string;commentary?:CatalogTurn['witness'];lead?:string}) |
  {verse:CatalogStory['verses'][number];additional:{id:string}[]};
type Stories=ReturnType<typeof storyPublication>;
type Edge=Pick<Relation,'id'|'kind'|'source'|'target'>;

export function storyLinks(graph:Graph,stories:Stories,visible:ReadonlySet<string>,policy:Policy){
  if(graph.target!=='research'||stories.target!==policy.target)throw Error('story target mismatch');
  const byId=new Map(graph.witnesses?.map(w=>[w.id,w]));
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  const revisions=new Map(stories.revisions.map(r=>[r.event,r.revision]));
  const reports=new Map(stories.reader.stories.flatMap(s=>s.reports.map(r=>[r.witness,{event:s.event,report:r.report}] as const)));
  const byTriple=new Map<string,{edge:Edge;ref:string}[]>();
  const bySupport=new Map<string,Edge[]>();
  for(const {id,kind,source:from,target:to,evidence,qualifiers} of graph.relations){
    if(kind==='TOLD_IN')continue;
    for(const ref of evidence){
      if(qualifiers.some(q=>q.evidence.includes(ref)))continue;
      if(!bySupport.has(ref))bySupport.set(ref,[]);
      const edge={id,kind,source:from,target:to};
      bySupport.get(ref)!.push(edge);
      const triple=keyOf(kind,from,to);
      if(!byTriple.has(triple))byTriple.set(triple,[]);
      byTriple.get(triple)!.push({edge,ref});
    }
  }
  const assertions=new Map(select(graph.evidence.map(e=>e.evidence).filter(e=>bySupport.get(e.id)?.some(r=>r.kind==='REVEALED_ABOUT')),policy)
    .selected.map(s=>[s.evidence.id,s]));
  const held:{id:string;reason:string}[]=[];
  function hold(id:string,reason:string){
    held.push({id,reason});
    return [];
  }
  function endpoint(id:string){
    const entity=entities.get(id);
    if(!entity||!visible.has(id))return;
    if(entity.kind==='PERSON')return id;
    if(!stories.books.destinations.has(id))return;
    const ref=keyOf('canonical',id);
    const w=byId.get(ref);
    if(w&&w.payload.id===id&&entity.attestations.includes(ref)&&digest(canonical(w.payload))===w.hash)return w.hash;
  }
  function candidate(id:string,witness:string,edges:Edge[],dependencies:string[],proof:Proof){
    const source=reports.get(witness)!;
    const hashes=dependencies.map(endpoint);
    if(hashes.includes(undefined))return hold(id,'endpoint unavailable');
    const hash=digest(canonical({revision:revisions.get(source.event),edges,hashes,proof}));
    return [{id,hash,edges,proof:{...source,witness,detail:proof}}];
  }
  const people=(graph.witnesses??[]).flatMap(({id,hash,payload:p})=>{
    if(!('story' in p)||!('person' in p)||!('action' in p||'turn' in p))return [];
    const witness=keyOf('canonical',p.story);
    const source=reports.get(witness);
    if(!source)return [];
    const reading=byId.get(witness)?.payload;
    if(!reading||!('origin' in reading)||reading.origin!=='catalog'||digest(canonical(p))!==hash||
      !entities.get(p.person)?.attestations.includes(id))return hold(id,'missing attribution');
    const edges=bySupport.get(id)??[];
    const role='action' in p;
    const kind=role?'INVOLVED_IN':'SPEAKS_IN';
    const targets=role||'pages' in reading?[source.event]:[source.event,source.report];
    if(edges.length!==targets.length||!targets.every(to=>edges.some(e=>e.source===p.person&&e.kind===kind&&e.target===to)))
      return hold(id,'incomplete relation');
    const record=keyOf('story-link',id);
    if(role)return candidate(record,witness,edges,[p.person,...p.identity?[p.identity]:[]],p);
    const turn=reading.moments[p.moment]?.turns?.[p.turn];
    if(!turn?.speaker?.person||keyOf('PERSON',turn.speaker.person)!==p.person||
      p.basis==='commentary'&&!turn.witness)return hold(id,'missing speaker');
    return candidate(record,witness,edges,[p.person],{...p,turnText:turn.text,commentary:turn.witness,lead:turn.lead});
  });
  const verses=[...reports].flatMap(([witness,source])=>{
    const reading=byId.get(witness)?.payload;
    if(!reading||!('origin' in reading)||reading.origin!=='catalog')throw Error('missing story '+witness);
    return reading.verses.flatMap(v=>{
      const id=keyOf('story-verse',witness,v.kind,v.from,v.to,v.about??'');
      const [surah,start]=v.from.split(':').map(Number);
      const [last,end]=v.to.split(':').map(Number);
      if(last!==surah||end<start||end-start>=entities.size)throw Error('invalid verse range');
      const person=v.about&&keyOf('PERSON',v.about);
      const kind=v.kind==='RECITED'?'RECITED_IN':'REVEALED_ABOUT';
      const edges:Edge[]=[];
      const dependencies=person?[person]:[];
      const support=bySupport.get(witness)??[];
      const additional:{id:string}[]=[];
      const existing=(kind:string,from:string,to:string)=>{
        const direct=support.find(e=>e.source===from&&e.kind===kind&&e.target===to);
        if(direct)return direct;
        for(const {ref,edge} of byTriple.get(keyOf(kind,from,to))??[]){
          const w=byId.get(ref);
          const p=w?.payload;
          if(w&&p&&'predicate' in p&&'report' in p&&p.report===source.report&&
            p.event===source.event&&p.route===reading.route&&p.sourceHash===reading.sourceHash&&
            digest(canonical(p))===w.hash){
            const link={kind:p.predicate,source:p.source,target:p.target};
            if(link.kind!==kind||link.source!==from||link.target!==to)continue;
            additional.push(p);
            return edge;
          }
          const assertion=assertions.get(ref);
          if(assertion){
            const support={id:ref,revision:assertion.hash,status:assertion.evidence.assertion.status,citations:assertion.evidence.citations};
            additional.push(support);
            return edge;
          }
        }
      };
      for(let n=start;n<=end;n++){
        const verse=keyOf('AYAH',surah+':'+n);
        dependencies.push(verse);
        const event=existing(kind,verse,source.event);
        if(!event)return hold(id,'incomplete verse range');
        edges.push(event);
        if(person){
          const about=existing('REVEALED_ABOUT',verse,person);
          if(!about)return hold(id,'missing verse subject');
          edges.push(about);
        }
      }
      return candidate(id,witness,edges,dependencies,{verse:v,additional});
    });
  });
  const candidates=[...people,...verses];
  const {selected,excluded}=selectRevisions(candidates,policy,c=>c);
  const links=new Map<string,Edge & {proofs:typeof candidates[number]['proof'][] }>();
  for(const {record} of selected)for(const edge of record.edges){
    if(!links.has(edge.id))links.set(edge.id,{...edge,proofs:[]});
    links.get(edge.id)!.proofs.push(record.proof);
  }
  const rows=[...links.values()];
  const verseInputs=selected.flatMap(({record:{proof}})=>'verse' in proof.detail?
    [{event:proof.event,witness:proof.witness,...proof.detail,
      assertions:proof.detail.additional.flatMap(a=>assertions.get(a.id)?.evidence??[])}]:[]);
  return {held,excluded,revisions:candidates.map(c=>({record:c.id,revision:c.hash})),
    reader:{verseInputs,outgoing:Map.groupBy(rows,r=>r.source),incoming:Map.groupBy(rows,r=>r.target)}};
}
