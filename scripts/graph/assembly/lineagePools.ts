import { sexAtMention } from '../../../src/lib/model/sexInText';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import { nasabFathers,nasabFillIds } from '../../../shared/quiz/lineagePool';
import { lineOf } from '../../../shared/tarajimLine';
import { nominativeName,nasabFromChild,nasabOf,parentSex,strip } from '../../../src/lib/model/nasab';
import type { historyPublication } from './historyPublication';

type Reader=ReturnType<typeof historyPublication>['reader'];

export function lineagePools(reader:Reader){
  const identities=loadIdentities();
  const inputs=reader.directory.map(({id,name,accounts})=>{
    const own=accounts.find(a=>a.own)!;
    const text=String(own.value);
    const nasab=nasabOf(text);
    const parents=reader.links(id).flatMap(link=>{
      if(link.kind!=='CHILD_OF'||link.direction!=='outgoing'||link.attributedOnly)return [];
      const parent=reader.people.get(link.other);
      if(!parent||parent.attributedOnly)return [];
      const slug=String(JSON.parse(link.other)[1]);
      const identity=identities.get(slug);
      const evidence=reader.source(link.ref).evidence;
      const quote=evidence?.statements.flatMap(s=>s.quotes.map(q=>q.raw)).join(' ')??'';
      const label=identity?.name??parent.profile?.name??parent.facts.find(f=>f.predicate==='name.full')?.value;
      if(typeof label!=='string')return [];
      const name=strip(label);
      const mention=evidence?.object?.mention.exact;
      const at=mention?quote.indexOf(mention):-1;
      const context=mention&&at>=0&&at===quote.lastIndexOf(mention)?sexAtMention(quote,mention,at):[];
      const sex=parent.facts.find(f=>f.predicate==='sex')?.value??(context.length===1?context[0]:undefined)??parentSex({name,text:quote},nasab).sex;
      return [{slug,name,sex:typeof sex==='string'?sex:undefined}];
    });
    const children=reader.links(id).flatMap(link=>link.kind==='CHILD_OF'&&link.direction==='incoming'&&!link.attributedOnly?
      [{slug:String(JSON.parse(link.other)[1])}]:[]);
    const refs=own.passages.map(({volume,page})=>({volume,page}));
    return {slug:String(JSON.parse(id)[1]),name,parents,children,nasab,fullName:{text,refs,ref:own.ref}};
  });
  const bySlug=new Map(inputs.map(p=>[p.slug,p]));
  const people=inputs.map(p=>({...p,...nasabFromChild(p,bySlug)}));
  const fatherKeys=Object.fromEntries(people.map(p=>[p.slug,p.parents.find(a=>a.sex==='MALE')?.slug??
    lineOf(p,people).slice(1,3).map(a=>a.bare).join('/')]));
  const biographies=reader.directory.map(({id,name,unit,number,accounts},i)=>{
    const person=people[i];
    const heading=person.fullName;
    const readings=accounts.map(account=>{
      const source=reader.source(account.ref).evidence!;
      const text=String(account.value).replace(/,/g,'،');
      return {ref:account.ref,label:account.own?text:nominativeName(text),
        status:source.assertion.status,reports:source.statements.map(s=>s.report),
        quotes:account.quotes.map(q=>q.id),passages:account.passages.map(q=>q.id)};
    });
    return {id,name,unit,number,heading:{...heading,text:heading.text.replace(/,/g,'،')},readings,
      line:lineOf(person,people).map(node=>node.bare)};
  });
  return {biographies,fatherKeys,nasabFathers:nasabFathers(people),nasabFill:nasabFillIds(people)};
}
