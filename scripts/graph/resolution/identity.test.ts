import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { resolveEvidence } from '../../../src/lib/knowledge/evidence';
import { historyRefs } from '../../../src/lib/knowledge/domains/history';
import { attendanceCandidates,checkNames,identityIndex } from './identity';
import { mentionFacts,resolveMention } from '../extraction/people';
import { digest } from '../assembly/records';
import type { Graph } from '../assembly/records';

const person=(slug:string,value:string):Graph['entities'][number]=>({
  id:JSON.stringify(['PERSON',slug]),kind:'PERSON',attestations:['ref'],
  facts:[{id:slug,predicate:'NAME',role:'full',value,evidence:['ref']}],
});

it('accepts an uncontested name with no grandfather and refuses new namesakes',()=>{
  const name='أبو زيد';
  const payload=resolveMention({status:'accepted',resolution:'name',name,person:'first',
    exact:name,paragraphHash:digest(name),basis:'heading',anchor:'1/1-p1'},name,'source','rules')!;
  const graph:Graph={schema:1,target:'research',projection:'people-mentions',entities:[],relations:[],evidence:[],
    witnesses:[{payload,id:payload.id,hash:digest(name)}]};
  checkNames(graph);
  graph.entities.push(person('namesake','أبي زيد'));
  expect(()=>checkNames(graph)).toThrow(/review identity/);
});

it('requires the selected name and its distinguishing context in the original passage',()=>{
  const exact='مالك بن ربيعة',quote='ثعلبة بن '+exact;
  const row={person:'malik',anchor:'1/1-p1',status:'accepted' as const,resolution:'context' as const,
    name:exact,exact,paragraphHash:digest(quote),context:quote,basis:'child'};
  expect(resolveMention(row,quote,'source','rules')?.status).toBe('accepted');
  expect(()=>resolveMention({...row,context:'زيد بن '+exact},quote,'source','rules')).toThrow(/context/);
  expect(()=>resolveMention({...row,name:'مالك بن زيد'},quote,'source','rules')).toThrow(/unsupported name/);
});

it('keeps two people with the same kunya as candidates until context distinguishes them',()=>{
  const lookup=identityIndex({entities:[person('one','أبو زيد'),person('two','أَبُو زَيْدٍ')]});
  expect([...lookup('أبي زيد')]).toEqual(['one','two']);
  expect(lookup('زيد').size).toBe(0);
});

it('keeps a bare patronymic ambiguous when another person has a tribal qualifier',()=>{
  const lookup=identityIndex({entities:[person('short','زيد بن عمرو'),person('qualified','زيد بن عمرو الأنصاري الخزرجي')]});
  expect([...lookup('زيد بن عمرو')].sort()).toEqual(['qualified','short']);
  expect([...lookup('زيد بن عمرو الأنصاري')]).toEqual(['qualified']);
  expect([...lookup('زيد بن عمرو الأنصاري الخزرجي')]).toEqual(['qualified']);
  expect(lookup('زيد بن عمر').size).toBe(0);
});

it('requires the reviewed kunya immediately before the name and preserves other bearers',()=>{
  const exact='زيد بن عمر',quote='أبي خالد '+exact;
  const row={person:'one',anchor:'1/1-p1',status:'accepted' as const,resolution:'name' as const,
    name:exact,exact,paragraphHash:digest(quote),kunya:{name:'أبو خالد',support:'explicit naming'},basis:'heading'};
  const payload=resolveMention(row,quote,'source','rules')!;
  const graph:Graph={schema:1,target:'research',projection:'people-mentions',entities:[],relations:[],evidence:[],
    witnesses:[{payload,id:payload.id,hash:digest(quote)}]};
  graph.entities.push({kind:'PERSON',id:JSON.stringify(['PERSON','one']),attestations:[payload.id],facts:mentionFacts(payload,payload.id)});
  graph.entities.push(person('two','أبو خالد'));
  const lookup=identityIndex(graph);
  expect(lookup('أبي خالد')).toEqual(new Set(['one','two']));
  const chain='أبي خالد بن '+exact;
  expect(()=>resolveMention({...row,paragraphHash:digest(chain)},chain,'source','rules')).toThrow(/kunya/);
});

it('splits a corroborated kunya from the selected name before following its printed lineage',()=>{
  const row={anchor:'1/1-p1',person:'one',status:'accepted' as const,resolution:'name' as const,
    name:'زيد بن سعد',kunya:{name:'أبو خالد',support:'explicit naming'},basis:'lineage'};
  const read=(exact:string,tail:string,support=row.kunya.support)=>{
    const quote='ابن '+exact+tail;
    return resolveMention({...row,kunya:{...row.kunya,support},exact,paragraphHash:digest(quote)},quote,'source','rules')!;
  };
  const exact='أَبِي خَالِدٍ زَيْدِ';
  const payload=read(exact,' بن سعد بن عمرو');
  expect(payload.exact).toBe(exact);
  expect(mentionFacts(payload,'ref').map(f=>[f.predicate,f.role,f.value])).toEqual([
    ['NAME','full','زَيْدِ بن سعد'],['KUNYA',undefined,'أبو خالد'],
  ]);
  expect(()=>read(exact,' بن سعد','')).toThrow(/kunya/);
  expect(()=>read(exact,' بن عمرو')).toThrow(/name/);
  expect(()=>read('أبي خالد بن زيد',' بن سعد')).toThrow(/kunya/);
});

it('keeps explicit alternative readings on one person and checks both for collisions',()=>{
  const exact='سَلِيم - أَوْ سَالِم - بنِ زَيْدٍ',quote='ابن '+exact+' بن سعد';
  const row={person:'one',anchor:'1/1-p1',status:'accepted' as const,resolution:'name' as const,
    name:'سليم بن زيد',reportedVariant:'سالم بن زيد',exact,paragraphHash:digest(quote),basis:'same lineage'};
  const payload=resolveMention(row,quote,'source','rules')!;
  const facts=mentionFacts(payload,'ref');
  expect(payload.exact).toBe(exact);
  expect(facts.map(f=>[f.predicate,f.role,f.value,f.evidence])).toEqual([
    ['NAME','full','سَلِيم بنِ زَيْدٍ',['ref']],['NAME','variant','سَالِم بنِ زَيْدٍ',['ref']],
  ]);
  const graph:Graph={schema:1,target:'research',projection:'people-mentions',relations:[],evidence:[],
    entities:[{...person('one',row.name),facts}],witnesses:[{id:'ref',payload,hash:digest(quote)}]};
  checkNames(graph);
  for(const name of [row.name,row.reportedVariant])expect(identityIndex(graph)(name)).toEqual(new Set(['one']));
  graph.entities.push(person('two',row.reportedVariant));
  expect(()=>checkNames(graph)).toThrow(/review identity/);
  expect(()=>resolveMention({...row,reportedVariant:'سالم بن سعد'},quote,'source','rules')).toThrow(/alternative names/);
  for(const text of ['سليم و سالم بن زيد','سليم بن عمرو أو سالم بن زيد','سليم أو سليم بن زيد']){
    expect(()=>resolveMention({...row,exact:text,paragraphHash:digest(text)},text,'source','rules')).toThrow(/alternative names/);
  }
});

it('indexes both daughter forms and keeps the printed lineage on a name starting with a kunya',()=>{
  const exact='أُمُّ زَيْدٍ ابْنَةُ سَعْدٍ',name='أم زيد بنت سعد';
  const row={person:'one',anchor:'1/1-p1',status:'accepted' as const,resolution:'name' as const,
    name,exact,paragraphHash:digest(exact),basis:'named in a biography'};
  const reading=resolveMention(row,exact,'source','rules')!;
  const facts=mentionFacts(reading,'ref');
  expect(facts).toMatchObject([{predicate:'NAME',role:'full',value:exact}]);
  const lookup=identityIndex({entities:[{...person('one',name),facts}]});
  expect(lookup(name)).toEqual(new Set(['one']));
  expect(lookup(exact)).toEqual(lookup(name));
  expect(lookup('أم زيد ابنه سعد').size).toBe(0);
});

it('uses a parent’s explicit age restriction only to disambiguate attendance at the same event',()=>{
  const folders=loadModel('.');
  const evidence=resolveEvidence(historyRefs(folders).find(r=>r.predicate==='ABSENT_FROM')!,unitLookup(folders));
  const quote=evidence.statements[0].quotes[0];
  const name='زيد بن عمرو',child=person('child',name),other=person('other',name+' بن سعد');
  const father=person('father','عمرو بن خالد');
  const event='["EVENT","first"]';
  const graph:Graph={schema:1,target:'research',projection:'integrated',entities:[child,other,father],
    evidence:[{hash:'test',evidence}],relations:[
      {id:'family',kind:'CHILD_OF',source:child.id,target:father.id,evidence:['family-source'],qualifiers:[]},
      {id:'absence',kind:'ABSENT_FROM',source:father.id,target:event,evidence:[evidence.id],qualifiers:[]}
    ]};
  evidence.assertion.status='PROPOSED';
  quote.raw='لم يشهد يوم بدر';
  expect(attendanceCandidates(graph)(name,event)).toEqual(new Set(['child','other']));
  quote.raw='اسْتُصْغِرَ يَوْمَ بَدْرٍ';
  expect(attendanceCandidates(graph)(name,event)).toEqual(new Set(['other']));
  expect(attendanceCandidates(graph)(name,'["EVENT","second"]')).toEqual(new Set(['child','other']));
  expect(identityIndex(graph)(name)).toEqual(new Set(['child','other']));
  evidence.assertion.status='DISPUTED';
  expect(attendanceCandidates(graph)(name,event)).toEqual(new Set(['child','other']));
});

it('keeps a reported name searchable alongside a sibling with that name',()=>{
  const quote='أبو خالد بن عمر، اسمه سعد، وقيل: زيد.';
  const account={status:'accepted' as const,resolution:'context' as const,anchor:'1/1-p1',person:'one',
    context:quote,paragraphHash:digest(quote),exact:'أبو خالد بن عمر',name:'سعد بن عمر',reportedVariant:'زيد بن عمر',
    kunya:{name:'أبو خالد',support:'Heading'},basis:'Alternative given name'};
  const first=resolveMention(account,quote,'source','rules')!;
  const context='خالد بن عمر، وأخوه: زيد';
  const sibling={status:'accepted' as const,resolution:'context' as const,anchor:'1/1-p2',person:'two',
    context,paragraphHash:digest(context),exact:'زيد',name:'زيد بن عمر',basis:'Reviewed sibling lineage'};
  const second=resolveMention(sibling,context,'source','rules')!;
  const graph:Graph={schema:1,target:'research',projection:'people-mentions',relations:[],evidence:[],
    witnesses:[first,second].map(payload=>({id:payload.id,payload,hash:'test'})),
    entities:[first,second].map(p=>({...person(p.person,p.exact),facts:mentionFacts(p,p.id)}))};
  checkNames(graph);
  const lookup=identityIndex(graph);
  expect(lookup(account.name)).toEqual(new Set(['one']));
  expect(lookup(account.kunya.name)).toEqual(new Set(['one']));
  expect(lookup(sibling.name)).toEqual(new Set(['one','two']));
  expect(()=>resolveMention({...account,reportedVariant:'زيد بن عمرو'},quote,'source','rules')).toThrow(/reported names/);
  expect(()=>resolveMention({...sibling,name:'زيد بن عمرو'},context,'source','rules')).toThrow(/sibling lineage/);
});
