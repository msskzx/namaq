import { eventRosters } from './events';
import { filterSupport } from './relations';
import { select,selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import { ofBattle } from '../../../src/lib/model/types';
import { canonical,digest,type Graph } from './records';

export function rosterPublication(graph:Graph,people:ReadonlySet<string>,policy:Policy){
  if(graph.target!=='research'||!graph.events)throw Error('expected research events');
  const edges=new Map(graph.relations.filter(e=>ofBattle(e.kind)).map(e=>[e.id,e]));
  const refs=new Set([...edges.values()].flatMap(e=>[...e.evidence,...e.qualifiers.flatMap(q=>q.evidence)]));
  const claims=select(graph.evidence.filter(r=>refs.has(r.evidence.id)).map(r=>r.evidence),policy);
  const witnesses=(graph.witnesses??[]).filter(w=>refs.has(w.id));
  const readings=selectRevisions(witnesses,policy,w=>{
    if(!('passages' in w.payload)||digest(canonical(w.payload))!==w.hash)throw Error('invalid roster source '+w.id);
    return w;
  });
  const sources=new Map<string,{evidence:typeof claims.selected[number]['evidence']}|{witness:typeof witnesses[number]}>();
  for(const {evidence} of claims.selected)sources.set(evidence.id,{evidence});
  for(const {record} of readings.selected)sources.set(record.id,{witness:record});
  const chosen=filterSupport([...edges.values()],id=>sources.has(id));
  const selected=new Map(chosen.map(e=>[e.id,e]));
  const rebuilt=refs.size===sources.size?undefined:eventRosters({...graph,relations:chosen});
  const held:{event:string;person:string;missing:string[]}[]=[];
  const rows=graph.events.flatMap(({event,roster})=>roster.flatMap(original=>{
    const {person}=original;
    const links=original.edges.map(id=>{
      const edge=edges.get(id);
      if(!edge||edge.source!==person||edge.target!==event)throw Error('invalid roster link '+id);
      return edge;
    });
    if(!links.length)throw Error('missing roster support '+person);
    const row=rebuilt?rebuilt.get(event)?.find(r=>r.person===person):original;
    const missing=[person,...row?.side?[row.side]:[]].filter(p=>!people.has(p));
    if(!row||missing.length){
      held.push({event,person,missing:[...missing,...links.flatMap(e=>e.evidence.filter(id=>!sources.has(id)))]});
      return [];
    }
    return [{event,row,links:row.edges.map(id=>selected.get(id)!)}];
  }));
  const byEvent=Map.groupBy(rows,r=>r.event);
  const byPerson=Map.groupBy(rows,r=>r.row.person);
  const attached=new Set(rows.flatMap(r=>r.links.flatMap(e=>[...e.evidence,...e.qualifiers.flatMap(q=>q.evidence)])));
  return {held,revisions:witnesses.map(w=>({record:w.id,revision:w.hash})),reader:{
    roster(event:string){return (byEvent.get(event)??[]).map(r=>r.row);},
    links(id:string){
      return (byEvent.get(id)??byPerson.get(id)??[]).flatMap(r=>r.links.map(e=>({
        id:e.id,kind:e.kind,accounts:e.evidence.map(ref=>({ref,qualifiers:e.qualifiers.filter(q=>q.evidence.includes(ref))})),
        direction:e.source===id?'outgoing':'incoming',other:e.source===id?e.target:e.source,
      })));
    },
    source(ref:string){
      const source=sources.get(ref);
      if(!source||!attached.has(ref))throw Error('unselected roster source '+ref);
      return source;
    },
  }};
}
