import { bareName } from '../../../shared/tarajimLine';
import { virtueChoices,virtueContent } from '../../../shared/quiz/virtueChoices';
import type { Random } from '../../../shared/quiz/random';
import { nasabOf } from '../../../src/lib/model/nasab';
import type { historyPublication } from './historyPublication';
import type { virtuePublication } from './virtuePublication';

export function virtueQuiz(reader:ReturnType<typeof historyPublication>['reader'],selected:ReturnType<typeof virtuePublication>,random:Random){
  const people=reader.directory.map(({id,name,accounts})=>{
    const facts=reader.people.get(id)!.facts;
    const sex=String(facts.find(f=>f.predicate==='sex')!.value);
    const aliases=facts.filter(f=>f.predicate==='name.kunya'||f.predicate==='name.laqab').map(f=>String(f.value));
    const parents=reader.links(id).filter(l=>l.kind==='CHILD_OF'&&l.direction==='outgoing'&&!l.attributedOnly);
    const father=parents.find(l=>reader.people.get(l.other)?.facts.some(f=>f.predicate==='sex'&&f.value==='MALE'));
    const lineage=nasabOf(String(accounts.find(a=>a.own)!.value));
    const family=father?.other??lineage.slice(1,3).map(bareName).join('/');
    return {id,slug:String(JSON.parse(id)[1]),sex,name,aliases,family,father:lineage[1]};
  });
  const names=Map.groupBy(people,p=>bareName(p.name));
  const available=people.filter(p=>names.get(bareName(p.name))!.length===1);
  return selected.rows.flatMap(({person,ref,by,attributed,sahih,passages})=>{
    const subject=people.find(p=>p.id===person);
    if(!subject||attributed||sahih.length)return [];
    const e=reader.source(ref).evidence!;
    const text=String(reader.properties(person).find(f=>f.ref===ref&&f.predicate==='virtue')!.value).replace(/,/g,'،');
    const refs=passages.map(span=>{
      const q=e.citations.find(c=>c.id===span)!;
      return {volume:q.volume,page:q.page};
    }).filter((p,i,all)=>all.findIndex(q=>q.page===p.page&&q.volume===p.volume)===i);
    const fact={text,by,refs,id:e.unit.id+'#'+e.assertion.id,
      anonymous:e.statements.every(s=>s.report.voice==='REPORTED_ANONYMOUS')?true as const:undefined};
    const choices=virtueChoices(subject,available,p=>p.family,fact,subject.aliases,subject.father);
    if(choices.length<3)return [];
    return [{key:'TARAJIM_VIRTUE:'+ref,ref,person,...virtueContent(subject,choices,fact,random)}];
  });
}
