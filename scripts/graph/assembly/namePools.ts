import { kunyaFacts,laqabFacts } from '../../../shared/tarajimNames';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { historyPublication } from './historyPublication';

export function namePools(reader:ReturnType<typeof historyPublication>['reader']){
  const bearers=new Map<string,Set<string>>();
  const rows=reader.directory.map(({id,name})=>{
    const readings=reader.properties(id).flatMap(f=>{
      if(f.predicate!=='KUNYA'&&f.predicate!=='LAQAB')return [];
      const e=reader.source(f.ref).evidence;
      if(!e||e.subject.key!==id||!('spans' in e.assertion.value))return [];
      const {predicate,status}=e.assertion;
      const title=predicate==='LAQAB'&&'classified' in e.assertion.value?String(f.value):undefined;
      if(title)bearers.set(title,(bearers.get(title)??new Set()).add(id));
      const text=e.assertion.value.spans?.map(span=>{
        const q=e.citations.find(c=>c.id===keyOf('span',e.unit.id,span)&&c.layer==='MAIN');
        return q?.raw;
      });
      if(!text?.length||text.some(t=>!t))return [];
      return [{ref:f.ref,id:e.unit.id+'#'+e.assertion.id,predicate,title,text:text.join('؛ '),
        disputed:status==='DISPUTED'?true as const:undefined,
        anonymous:e.statements.every(s=>s.report.voice==='REPORTED_ANONYMOUS')?true as const:undefined}];
    });
    return {slug:String(JSON.parse(id)[1]),name,readings};
  });
  const people=rows.map(({slug,name,readings})=>({slug,name,
    kunya:readings.filter(r=>r.predicate==='KUNYA'),
    laqab:readings.filter(r=>r.predicate==='LAQAB'&&!r.title),
    titles:readings.filter(r=>r.title).map(r=>({...r,shared:bearers.get(r.title!)!.size>1})),
  }));
  const pool=(facts:ReturnType<typeof kunyaFacts<typeof people[number]>>)=>facts.map(({person,name,fact})=>({
    person:keyOf('PERSON',person.slug),name,ref:fact.ref,id:fact.id,
  }));
  return {kunya:pool(kunyaFacts(people)),laqab:pool(laqabFacts(people))};
}
