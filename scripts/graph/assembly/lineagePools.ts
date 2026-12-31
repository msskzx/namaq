import { sexAtMention } from '../../../src/lib/model/sexInText';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import { nasabFathers,nasabFillIds } from '../../../shared/quiz/lineagePool';
import { lineOf, settledFather } from '../../../shared/tarajimLine';
import { nasabFromChild,nasabOf,parentSex,strip } from '../../../src/lib/model/nasab';
import type { historyPublication } from './historyPublication';

type Reader=ReturnType<typeof historyPublication>['reader'];

export function lineagePools(reader:Reader){
  const identities=loadIdentities();
  const inputs=reader.directory.map(({id,name,accounts})=>{
    const own=accounts.find(a=>a.own)!;
    const text=String(own.value);
    const nasab=nasabOf(text);
    const parents=reader.links(id).flatMap(link=>{
      if(link.kind!=='CHILD_OF'||link.direction!=='outgoing')return [];
      const parent=reader.people.get(link.other);
      if(!parent)return [];
      const slug=String(JSON.parse(link.other)[1]);
      const identity=identities.get(slug);
      const label=identity?.name??parent.profile?.name??parent.facts.find(f=>f.predicate==='NAME'&&f.role==='full')?.value;
      if(typeof label!=='string')return [];
      const name=strip(label);
      const hints=new Set(link.accounts.flatMap(({ref})=>{
        const evidence=reader.source(ref).evidence;
        const quote=evidence?.statements.flatMap(s=>s.quotes.map(q=>q.raw)).join(' ')??'';
        const mention=evidence?.object?.mention.exact;
        const at=mention?quote.indexOf(mention):-1;
        const context=mention&&at>=0&&at===quote.lastIndexOf(mention)?sexAtMention(quote,mention,at):[];
        const hint=context.length===1?context[0]:parentSex({name,text:quote},nasab).sex;
        return hint?[hint]:[];
      }));
      const sex=parent.facts.find(f=>f.predicate==='SEX')?.value??(hints.size===1?[...hints][0]:undefined);
      return [{slug,name,disputed:link.attributedOnly,sex:typeof sex==='string'?sex:undefined}];
    });
    const children=reader.links(id).flatMap(link=>link.kind==='CHILD_OF'&&link.direction==='incoming'&&!link.attributedOnly?
      [{slug:String(JSON.parse(link.other)[1])}]:[]);
    const refs=own.passages.map(({volume,page})=>({volume,page}));
    return {slug:String(JSON.parse(id)[1]),name,parents,children,nasab,fullName:{text,refs}};
  });
  const bySlug=new Map(inputs.map(p=>[p.slug,p]));
  const people=inputs.map(p=>({...p,...nasabFromChild(p,bySlug)}));
  const fatherKeys=Object.fromEntries(people.map(p=>[p.slug,settledFather(p)?.slug??
    lineOf(p,people).slice(1,3).map(a=>a.bare).join('/')]));
  return {fatherKeys,nasabFathers:nasabFathers(people),nasabFill:nasabFillIds(people)};
}
