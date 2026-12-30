import { graphFact } from '../../../shared/graphGlossary';
import { projectRelation } from '../../../src/lib/knowledge/graphTerms';
import { nameFromMention } from '../../../src/lib/model/name';
import { matchForm } from '../../../src/lib/model/span';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Fact } from '../../../src/lib/knowledge/types';
import type { Graph } from '../assembly/records';
import { nameKey,withoutNisba } from './identity';

export const derivedName=(fact:Fact)=>fact.id.startsWith('["relationship-name",');

export function selectedName(text:string,exact:string,occurrence:number,slug:string){
  const needle=matchForm(exact);
  if(!needle||!Number.isInteger(occurrence)||occurrence<1)return;
  let end=0;
  for(let i=0;i<occurrence;i++){
    const start=text.indexOf(needle,end);
    if(start<0)return;
    end=start+needle.length;
  }
  const name=nameFromMention(needle,slug);
  const key=nameKey(name);
  if(!key)return;
  if(/^(?:اخت|اخ|بنت|بن|زوجة|والد|والدة|ابوه|امه|هو|هي)(?: |$)/u.test(key))return {name:'',tail:text.slice(end)};
  return {name,tail:text.slice(end)};
}

export function relationshipNames(graph:Graph){
  const records=new Map(graph.evidence.map(({evidence:e})=>[e.id,e]));
  const links=new Map(graph.relations.flatMap(r=>r.evidence.map(ref=>[ref,r] as const)));
  const reports=new Map(graph.witnesses?.flatMap(({payload:p})=>'hadith' in p?[[p.id,p.hadith.routes] as const]:[]));
  const roles=new Map(graph.witnesses?.flatMap(({id,payload:p})=>'action' in p&&p.identity&&p.naming?[[id,p] as const]:[]));
  const results=new Map<string,{facts:Fact[];disputedClaims:string[];reason:string;spans:string[];support:string[]}>();
  for(const person of graph.entities){
    if(person.kind!=='PERSON'||person.facts.some(f=>!derivedName(f)&&(f.predicate==='NAME'||f.predicate==='KUNYA')))continue;
    const slug=JSON.parse(person.id)[1];
    const spans=new Set<string>();
    const candidates=person.attestations.flatMap(ref=>{
      const role=roles.get(ref);
      if(role?.naming&&role.identity&&role.person===person.id){
        const {exact,context}=role.naming;
        const routes=reports.get(role.identity)?.filter(r=>r.text.includes(context));
        if(routes?.length!==1||routes[0].text.split(context).length!==2||context.split(exact).length!==2)
          throw Error('changed report identification '+role.identity);
        const value=nameFromMention(exact,slug);
        return [{ref,value,words:value.split(' ').length,extended:false,quotes:[role.identity,context]}];
      }
      const e=records.get(ref);
      if(!e||e.assertion.status==='REJECTED')return [];
      const edge=links.get(ref);
      if(e.object){
        const expected=projectRelation({kind:e.assertion.predicate,from:e.subject.key,to:e.object.key});
        if(!edge||edge.kind!==expected.kind||edge.from!==expected.from||edge.to!==expected.to)return [];
      }else{
        const supported=person.facts.filter(f=>!derivedName(f)&&f.evidence.includes(ref));
        if(!supported.length)return [];
        const expected=graphFact(e.assertion.predicate);
        if(!supported.some(f=>f.predicate===expected.predicate&&f.role===expected.role))return [];
      }
      return [e.subject,e.object].flatMap(m=>{
        if(!m||m.key!==person.id||m.quote.layer!=='MAIN')return [];
        const i=m.identification;
        if(!i||i.agent!==slug||i.mention!==m.mention.id||!['PROPOSED','APPROVED'].includes(i.status)||
          !m.basis.length||i.basis.length!==m.basis.length||!m.basis.every((b,j)=>b.layer==='MAIN'&&i.basis[j]?.role))return [];
        spans.add(m.quote.raw);
        const selected=selectedName(m.quote.rendered,m.mention.exact,m.mention.occurrence,slug);
        if(!selected)return [];
        if(e.assertion.status==='DISPUTED'){
          if(!selected.name||!e.object&&e.assertion.predicate!=='title'||
            !m.basis.some(b=>nameKey(b.raw)===nameKey(m.mention.exact)))return [];
          return [{ref,value:selected.name,words:selected.name.split(' ').length,extended:false,quotes:[m.quote.raw,...m.basis.map(b=>b.raw)]}];
        }
        if(!selected.name){
          if(i.basis[0].role!=='SAME_WORK_EXPLICIT'||nameKey(selected.tail)!=='وهي ام')return [];
          const basis=m.basis[0];
          const [page]=JSON.parse(m.quote.anchor),[next,start]=JSON.parse(basis.anchor);
          if(start!=='0'||!page.endsWith('/MAIN')||next!==page.replace(/(\d+)\/MAIN$/,(_:string,n:string)=>(Number(n)+1)+'/MAIN'))return [];
          const value=withoutNisba(nameFromMention('أم '+basis.raw,slug));
          if(value.split(' ').length!==2)return [];
          return [{ref,value,words:2,extended:true,quotes:[m.quote.raw,basis.raw]}];
        }
        let value=selected.name;
        if(!/ (?:بن|بنت) /u.test(nameKey(value))&&i.basis.some(b=>b.role==='NASAB')){
          const continuation=m.basis.find((b,j)=>i.basis[j].role==='NASAB'&&b.rendered.startsWith(matchForm(m.mention.exact)+' * '));
          const tail=continuation?continuation.rendered.slice(matchForm(m.mention.exact).length):selected.tail;
          const words=tail.match(/^ (?:\* )?([\p{L}\p{M}]+) ([\p{L}\p{M}]+)(?: ([\p{L}\p{M}]+))?(?: ([\p{L}\p{M}]+))?/u);
          if(words&&['بن','بنت'].includes(nameKey(words[1]))){
            const count=['عبد','ابو','ام','امرؤ','معدي'].includes(nameKey(words[2]))?nameKey(words[3]??'')==='يا'?3:2:1;
            const father=words.slice(2,2+count);
            if(father.every(Boolean))value=nameFromMention([m.mention.exact,words[1],...father].join(' '),slug);
          }
        }
        return [{ref,value,words:value.split(' ').length,extended:selected.name!==value,quotes:[m.quote.raw,...m.basis.map(b=>b.raw)]}];
      });
    });
    const best=candidates.sort((a,b)=>b.words-a.words||Number(a.extended)-Number(b.extended)||a.ref.localeCompare(b.ref,'en'))[0];
    const facts:Fact[]=[];
    const selected=best?candidates.filter(c=>c.value===best.value):[];
    if(best){
      const {value}=best;
      const predicate=/^(?:ابو|ام) [^ ]+$/u.test(nameKey(value))?'name.kunya':'name.full';
      const [first,...rest]=[...new Set(selected.map(c=>c.ref))].sort();
      facts.push({id:keyOf('relationship-name',person.id,predicate,value),...graphFact(predicate),value,evidence:[first,...rest]});
      const variants=candidates.filter(c=>c.extended&&nameKey(c.value)!==nameKey(value)&&
        !nameKey(value).startsWith(nameKey(c.value)+' ')&&c.quotes.slice(1).some(q=>nameKey(q)===nameKey(c.value)));
      for(const [variant,group] of Object.entries(Object.groupBy(variants,c=>c.value))){
        const [ref,...refs]=[...new Set(group!.map(c=>c.ref))].sort();
        facts.push({id:keyOf('relationship-name',person.id,'name.variant',variant),...graphFact('name.variant'),value:variant,evidence:[ref,...refs]});
        selected.push(...group!);
      }
    }
    const disputedClaims=[...new Set(selected.flatMap(c=>{
      const e=records.get(c.ref);
      if(e?.assertion.status!=='DISPUTED')return [];
      const subject=JSON.parse(e.subject.key)[1];
      return [e.object?subject+' '+e.assertion.predicate+' '+JSON.parse(e.object.key)[1]:subject+' · '+e.assertion.predicate];
    }))];
    const reason=disputedClaims.length?'The passage names the person. The cited claim remains disputed.':best?roles.has(best.ref)?'Named in the cited report':best.extended?'Name completed from the cited identification basis':'Longest identified mention':
      spans.size?'The mention describes a relative without a usable name':'No eligible identified mention in a fact or relationship';
    results.set(person.id,{facts,disputedClaims,reason,spans:[...spans],support:[...new Set(selected.flatMap(c=>c.quotes))]});
  }
  return results;
}
