import { readFileSync } from 'node:fs';
import { loadStorePage,pageAnchors } from '../../../src/lib/history/sourceStore';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import { identityIndex,nameKey } from '../resolution/identity';
import { digest,type Graph } from '../assembly/records';
import reviews from './identityMatches.json';

export function reviewedMatches(graph:Graph){
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  const matches=new Map<string,{canonicalItem:string;identityChange:'record'|'correction';replacement:boolean;reason:string;review:{decision:string;citation:string;passage:string}}>();
  for(const row of reviews){
    const item='person:'+row.legacy,canonicalItem='person:'+row.canonical;
    const target=entities.get(keyOf('PERSON',row.canonical));
    if(!target)continue;
    if(entities.has(keyOf('PERSON',row.legacy))||matches.has(item)||digest(readFileSync('data/entities/people/'+row.legacy+'.json'))!==row.legacyHash)
      throw Error('recheck legacy identity '+item);
    let citation=row.seed+' · Islamweb 60/'+row.entry+' · '+row.unit;
    if(row.kunya){
      const evidence=row.passages[0];
      const witness=graph.witnesses?.find(({id,payload:p})=>'paragraphHash' in p&&p.status==='accepted'&&
        p.person===row.canonical&&p.kunya?.name===row.kunya&&p.anchor===evidence.anchor&&
        p.paragraphHash===evidence.hash&&target.attestations.includes(id));
      if(!witness||!('kunya' in witness.payload)||!witness.payload.kunya)continue;
      if(row.replacement&&(!row.passages[1]||witness.payload.nextHash!==row.passages[1].hash||
        !target.facts.some(f=>f.predicate==='NAME'&&f.role==='full'&&f.evidence.includes(witness.id))))continue;
      citation=witness.payload.kunya.support;
    }else if(!target.attestations.some(ref=>ref.startsWith('["assertion","'+row.unit+'",')))continue;
    const passage=row.passages.map(({anchor,hash})=>{
      const [volume,page]=anchor.split('-')[0].split('/');
      const source=loadStorePage('.','siyar-alam-al-nubala-risalah',+volume,page);
      const text=source&&pageAnchors(+volume,page,source.body).get(anchor);
      if(!text||digest(text)!==hash)throw Error('changed identity evidence '+anchor);
      return anchor+' · '+text;
    }).join('\n');
    if(row.change!=='record'&&row.change!=='correction')throw Error('unclassified identity change '+item);
    matches.set(item,{canonicalItem,identityChange:row.change,replacement:!!row.replacement,reason:(row.replacement?'Corrected ID ':'Same person as ')+canonicalItem+'. '+row.reason,review:{decision:'identity',citation,passage}});
  }
  return matches;
}

export function researchIdentities(graph:Graph,registry=loadIdentities()){
  const matches=reviewedMatches(graph);
  const redirects=new Map<string,string>();
  for(const row of reviews){
    if(!matches.has('person:'+row.legacy))continue;
    const legacy=registry.get(row.legacy);
    if(!legacy||(row.replacement?registry.has(row.canonical):!registry.has(row.canonical)))throw Error('recheck identity '+row.legacy);
    if(row.replacement&&!graph.entities.find(e=>e.id===keyOf('PERSON',row.canonical))?.facts.some(f=>
      f.predicate==='NAME'&&f.role==='full'&&typeof f.value==='string'&&nameKey(f.value)===nameKey(legacy.name)))
      throw Error('legacy Arabic name differs '+row.legacy);
    redirects.set(row.legacy,row.canonical);
  }
  const resolve=(slug:string)=>redirects.get(slug)??slug;
  return {matches,resolve,lookup:identityIndex(graph)};
}
