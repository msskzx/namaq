import { readingDefinitions } from '../../../src/lib/glossary/registry';
import { normalizeWord } from '../../../shared/quran/normalize';
import type { Graph } from '../assembly/records';

export const nameWords=(text:string)=>(normalizeWord(text
  .replace(/\([٠-٩0-9]+\)/gu,' ')
  .replace(/(?<![\p{L}\p{M}])[اٱ]\p{M}*ب\p{M}*ن\p{M}*ة\p{M}*(?![\p{L}\p{M}])/gu,'بنت'))
  .match(/\p{L}+/gu)??[])
  .flatMap(w=>w==='ياليل'?['يا','ليل']:w==='ابي'||w==='ابا'?'ابو':w==='امرئ'?'امرؤ':w==='ابن'?'بن':w);

export const nameKey=(text:string)=>nameWords(text).join(' ');

export function withoutNisba(name:string){
  const words=name.trim().split(/\s+/u);
  while(words.length>1){
    const last=words.at(-1)!.replace(/\p{M}/gu,'');
    if(!/^ال\p{L}+ي(?:ة)?$/u.test(last)||['بن','بنت','عبد','ابو','ام'].includes(nameKey(words.at(-2)!)))break;
    words.pop();
  }
  return words.join(' ');
}

export function extendLineage(text:string,exact:string,end:number,key:string){
  const short=nameKey(exact);
  if(short===key)return exact;
  if(!short||![' بن ',' بنت '].some(link=>key.startsWith(short+link)))return;
  if(end>exact.length&&/[\p{L}\p{M}]/u.test(text[end-exact.length-1]))return;
  let value=exact;
  for(const [part] of text.slice(end).matchAll(/ [\p{L}\p{M}]+/guy)){
    value+=part;
    const candidate=nameKey(value);
    if(candidate===key)return value;
    if(!key.startsWith(candidate+' '))break;
  }
}

type SearchGraph=Pick<Graph,'entities'>&Partial<Pick<Graph,'evidence'>>;

export function propertyIndex(graph:SearchGraph){
  const index=new Map<string,Map<string,Set<string>>>();
  const key=(value:string|number|boolean)=>normalizeWord(String(value).trim()).toLowerCase();
  for(const entity of graph.entities)for(const {predicate,value} of entity.facts){
    const text=key(value);
    const fields=index.get(text)??new Map<string,Set<string>>();
    const ids=fields.get(predicate)??new Set<string>();
    ids.add(entity.id);
    fields.set(predicate,ids);
    index.set(text,fields);
  }
  return (value:string|number|boolean,predicate?:string)=>{
    const fields=index.get(key(value));
    return new Set(predicate?fields?.get(predicate):[...fields?.values()??[]].flatMap(ids=>[...ids]));
  };
}

const identifiers=new Set(readingDefinitions().filter(d=>d.kind==='property'&&d.id.startsWith('name.')&&d.status==='active').map(d=>d.id));

export function identityIndex(graph:SearchGraph){
  const disputed=new Set(graph.evidence?.filter(r=>r.evidence.assertion.status==='DISPUTED').map(r=>r.evidence.id));
  const aliases=new Map<string,Set<string>>();
  function add(person:string,name:string){
    const key=nameKey(name);
    if(!key)return;
    const people=aliases.get(key)??new Set<string>();
    people.add(person);
    aliases.set(key,people);
  }
  for(const entity of graph.entities){
    if(entity.kind!=='PERSON')continue;
    const person=JSON.parse(entity.id)[1];
    for(const fact of entity.facts){
      if(!identifiers.has(fact.predicate)||typeof fact.value!=='string'||fact.predicate==='name.laqab'&&fact.evidence.every(ref=>disputed.has(ref)))continue;
      add(person,fact.value);
      if(fact.predicate==='name.laqab')continue;
      const short=withoutNisba(fact.value);
      const parts=fact.value.trim().split(/\s+/u);
      while(parts.length>short.split(/\s+/u).length){
        parts.pop();
        add(person,parts.join(' '));
      }
      if(fact.predicate==='name.full'){
        const words=nameKey(short).split(' ');
        for(let i=3;i<words.length;i++)if(words[i]==='بن'||words[i]==='بنت')add(person,words.slice(0,i).join(' '));
      }
    }
  }
  return (name:string)=>aliases.get(nameKey(name))??new Set<string>();
}

export function attendanceCandidates(graph:Graph,lookup=identityIndex(graph)){
  const underage=new Set(graph.evidence.filter(({evidence:e})=>e.assertion.status!=='DISPUTED'&&
    e.assertion.predicate==='ABSENT_FROM'&&e.statements.some(s=>s.quotes.some(q=>/^استصغر يوم /u.test(nameKey(q.raw)))))
    .map(({evidence:e})=>e.id));
  const parents=graph.relations.filter(r=>r.kind==='CHILD_OF');
  const tooYoung=graph.relations.filter(r=>r.kind==='ABSENT_FROM'&&r.evidence.some(id=>underage.has(id)));
  return (name:string,event:string)=>{
    const matches=lookup(name);
    if(matches.size<2)return matches;
    const excluded=new Set(tooYoung.filter(r=>r.to===event).map(r=>r.from));
    return new Set([...matches].filter(slug=>{
      const family=parents.filter(r=>r.from===JSON.stringify(['PERSON',slug]));
      return !family.some(r=>excluded.has(r.to));
    }));
  };
}

export function checkNames(graph:Graph){
  const lookup=identityIndex(graph);
  const candidates=attendanceCandidates(graph,lookup);
  for(const {payload:p} of graph.witnesses??[]){
    if('participantName' in p&&p.participantName){
      const matches=candidates(p.participantName,p.event);
      if(matches.size!==1||!matches.has(JSON.parse(p.person)[1]))throw Error('review participant identity '+p.id);
    }
    if(!('paragraphHash' in p)||p.status!=='accepted'||p.resolution!=='name')continue;
    const matches=new Set([...lookup(p.name),...(p.reportedVariant?lookup(p.reportedVariant):[])]);
    if([...matches].some(slug=>slug!==p.person))
      throw Error('review identity '+p.person+' at '+p.anchor+' '+[...matches].join(', '));
  }
}
