import { graphGlossary } from '../../../shared/graphGlossary';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Fact, Relation, Some } from '../../../src/lib/knowledge/types';
import { canonical } from './records';

type Triple=Pick<Relation,'kind'|'source'|'target'>;

export function endpoints({kind,source,target}:Triple){
  const rule=graphGlossary.relations[kind as keyof typeof graphGlossary.relations];
  if(!rule)throw Error('Unknown relation '+kind);
  return 'inverse' in rule && rule.inverse===kind && source>target ? {source:target,target:source} : {source,target};
}

export function relationKey(row:Triple){
  const {source,target}=endpoints(row);
  return keyOf(row.kind,source,target);
}

function distinct(refs:Set<string>):Some<string>{
  const [first,...others]=[...refs].sort();
  if(!first)throw Error('Missing relation evidence');
  return [first,...others];
}

export function consolidateRelations(rows:readonly Relation[]):Relation[]{
  const groups=new Map<string,{triple:Triple;refs:Set<string>;facts:Map<string,Fact>}>();
  for(const row of rows){
    const {kind}=row;
    const triple={kind,...endpoints(row)};
    const id=keyOf(kind,triple.source,triple.target);
    let group=groups.get(id);
    if(!group){
      group={triple,refs:new Set(),facts:new Map()};
      groups.set(id,group);
    }
    for(const ref of row.evidence)group.refs.add(ref);
    for(const fact of row.qualifiers){
      if(fact.evidence.some(ref=>!row.evidence.includes(ref)))throw Error('Unbound qualifier '+fact.id);
      const prior=group.facts.get(fact.id);
      if(prior&&canonical(prior)!==canonical(fact))throw Error('Conflicting qualifier '+fact.id);
      group.facts.set(fact.id,fact);
    }
  }
  return [...groups.keys()].sort().map(id=>{
    const {triple,refs,facts}=groups.get(id)!;
    return {id,...triple,evidence:distinct(refs),qualifiers:[...facts.keys()].sort().map(k=>facts.get(k)!)};
  });
}

export function filterSupport(rows:readonly Relation[],keep:(ref:string,row:Relation)=>boolean):Relation[]{
  return rows.flatMap(row=>{
    const refs=row.evidence.filter(ref=>keep(ref,row));
    if(!refs.length)return [];
    if(refs.length===row.evidence.length)return [row];
    const qualifiers=row.qualifiers.flatMap(f=>{
      const selected=f.evidence.filter(ref=>keep(ref,row));
      return selected.length?[{...f,evidence:distinct(new Set(selected))}]:[];
    });
    return [{...row,evidence:distinct(new Set(refs)),qualifiers}];
  });
}
