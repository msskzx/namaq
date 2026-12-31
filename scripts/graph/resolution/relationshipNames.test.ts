import { expect,it } from 'vitest';
import type { Graph } from '../assembly/records';
import { relationshipNames,selectedName } from './relationshipNames';
import { resolveMention } from '../extraction/people';
import { digest } from '../assembly/records';

it('replays identified mentions without a registry and retains independent citations for the longest name',()=>{
  const id='["PERSON","one"]',other='["PERSON","other"]';
  const raw='وَزَيْدِ بنِ عَمْرٍو';
  const refs=['one','two','disputed','short','wrong','unlinked','rejected'];
  const evidence=refs.map(ref=>{
    const exact=ref==='short'?'زيد':raw;
    return {evidence:{id:ref,assertion:{predicate:'CHILD_OF',status:ref==='disputed'?'DISPUTED':'PROPOSED'},
      subject:{key:other,quote:{raw}},object:{key:id,mention:{id:'m',exact,occurrence:1},
        quote:{layer:'MAIN',raw:exact,rendered:exact},basis:[{raw,rendered:raw,layer:'MAIN'}],
        identification:{agent:ref==='wrong'?'two':'one',mention:'m',status:ref==='rejected'?'REJECTED':ref==='disputed'?'DISPUTED':'PROPOSED',basis:[{role:'NASAB'}]}}}};
  });
  const graph={entities:[{kind:'PERSON',id,attestations:refs,facts:[]}],evidence,
    relations:[{kind:'CHILD_OF',source:other,target:id,evidence:refs.filter(r=>r!=='unlinked')}]} as unknown as Graph;
  const derive=()=>relationshipNames(graph).get(id)!.facts;
  const facts=derive();
  expect(facts).toEqual([expect.objectContaining({predicate:'NAME',role:'full',value:'زيد بن عمرو',evidence:['one','two']})]);
  const reversed=structuredClone(graph);
  const edge=reversed.relations[0];
  [edge.source,edge.target]=[edge.target,edge.source];
  expect(relationshipNames(reversed).get(id)!.facts).toEqual([]);
  edge.kind='MARRIED';
  for(const row of reversed.evidence)row.evidence.assertion.predicate='MARRIED';
  expect(relationshipNames(reversed).get(id)!.facts).toEqual(facts);
  graph.entities[0].facts=facts;
  expect(derive()).toEqual(facts);
  evidence[0].evidence.object.mention.occurrence=2;
  evidence[1].evidence.object.basis=[];
  expect(derive()[0]).toMatchObject({value:'زيد',evidence:['short']});
  graph.entities[0].attestations=['disputed','wrong','unlinked','rejected'];
  expect(derive()).toEqual([]);
});

it('keeps the chosen occurrence and excludes kin descriptions and a daughter’s trailing nisba',()=>{
  const text='هند بنت زيد بن عمرو الأنصارية ثم زيد بن عمرو';
  expect(selectedName(text,'زيد بن عمرو',2,'zayd')).toEqual({name:'زيد بن عمرو',tail:''});
  expect(selectedName(text,'زيد بن عمرو',3,'zayd')).toBeUndefined();
  expect(selectedName('أخت أبي جهل','أخت أبي جهل',1,'sister')?.name).toBe('');
  const exact='أم خالد',quote=exact+' ثم '+exact;
  const row={exact,name:exact,paragraphHash:digest(quote),anchor:'1/1-p1',status:'accepted' as const,
    resolution:'name' as const,person:'one',basis:'explicit'};
  expect(()=>resolveMention(row,quote,'source','rules')).toThrow(/ambiguous/);
  expect(resolveMention({...row,occurrence:2},quote,'source','rules')?.start).toBe(quote.lastIndexOf(exact));
  expect(()=>resolveMention({...row,occurrence:3},quote,'source','rules')).toThrow(/ambiguous/);
});

it('requires a unique report passage for a role name and keeps the exact mention in evidence',()=>{
  const id='["PERSON","one"]',exact='ضِمَادًا',context='أن '+exact+' قدم مكة',route={text:context};
  const graph={entities:[{id,kind:'PERSON',facts:[],attestations:['ref']}],relations:[],evidence:[],witnesses:[
    {id:'ref',payload:{person:id,action:'بايع',identity:'report',naming:{context,exact}}},
    {id:'source',payload:{id:'report',hadith:{routes:[route]}}},
  ]} as unknown as Graph;
  expect(relationshipNames(graph).get(id)).toMatchObject({facts:[{value:'ضماد',evidence:['ref']}],support:['report',context]});
  route.text=context+' '+context;
  expect(()=>relationshipNames(graph)).toThrow(/changed report identification/);
});

it('keeps a relative description out of the name unless its explicit continuation is on the next page',()=>{
  const id='["PERSON","one"]',exact='أخت زيد',raw=exact+'، وهي أم',continuation='خالد الأنصارية';
  const basis={anchor:'["book/v1/9/MAIN","0","14"]',raw:continuation,layer:'MAIN'};
  const subject={key:id,mention:{id:'m',exact,occurrence:1},basis:[basis],
    identification:{agent:'one',mention:'m',basis:[{role:'SAME_WORK_EXPLICIT'}],status:'PROPOSED'},
    quote:{raw,rendered:raw,layer:'MAIN',anchor:'["book/v1/8/MAIN","15","26"]'}};
  const graph={entities:[{id,kind:'PERSON',facts:[{predicate:'LAQAB',id:'t',evidence:['ref']}],attestations:['ref']}],
    relations:[],evidence:[{evidence:{id:'ref',subject,assertion:{predicate: 'LAQAB',status:'PROPOSED'}}}]} as unknown as Graph;
  expect(relationshipNames(graph).get(id)?.facts[0]).toMatchObject({predicate:'KUNYA',value:'أم خالد'});
  basis.anchor='["book/v1/10/MAIN","0","14"]';
  expect(relationshipNames(graph).get(id)?.facts).toEqual([]);
});

it('keeps a supported name independent of a disputed title or parentage without extending it',()=>{
  const id='["PERSON","person"]',child='["PERSON","child"]',exact='زيد',raw='زيد بن سعد';
  const mention={key:id,mention:{id:'m',exact,occurrence:1},quote:{raw,rendered:raw,layer:'MAIN'},
    basis:[{raw:exact,rendered:exact,layer:'MAIN'}],
    identification:{agent:'person',mention:'m',status:'PROPOSED',basis:[{role:'NASAB'}]}};
  const graph={entities:[{id,kind:'PERSON',attestations:['parent','title'],facts:[{id:'t',predicate:'LAQAB',value:'الصديق',evidence:['title']}]}],
    relations:[{kind:'CHILD_OF',source:child,target:id,evidence:['parent']}],
    evidence:[
      {evidence:{id:'parent',subject:{key:child},object:mention,assertion:{predicate:'CHILD_OF',status:'DISPUTED'}}},
      {evidence:{id:'title',subject:mention,assertion:{predicate: 'LAQAB',value:{classified:'title'},status:'DISPUTED'}}},
    ]} as unknown as Graph;
  const original=structuredClone(graph);
  const result=relationshipNames(graph).get(id)!;
  expect(result.facts).toMatchObject([{value:exact,evidence:['parent','title']}]);
  expect(result.disputedClaims).toEqual(['child CHILD_OF person','person · LAQAB']);
  expect(graph).toEqual(original);
  mention.basis[0].raw='سعد';
  expect(relationshipNames(graph).get(id)?.facts).toEqual([]);
});
