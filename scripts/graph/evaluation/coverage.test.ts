import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { graphGlossary } from '../../../shared/graphGlossary';
import { approveValues, reviewQueue } from '../vocabularyReview';
import { expect,it } from 'vitest';
import { loadGlossary, sourceValues } from '../../../src/lib/glossary/registry';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { placeLayer } from '../extraction/places';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { resolveEvidence } from '../../../src/lib/knowledge/evidence';
import { peopleFixture } from '../experiments/pilot';
import { dashboardVocabulary,baselineRows,markOtherSources,comparisonRows,profileEvent,eventStatus,propertyDetails,placeDetails,additions,compareRows,containsName,domainFor,index,markGains } from './coverage';
import type { Graph } from '../assembly/records';
import { corpus } from '../assembly/corpus';

it('keeps each catalog verse citation and the original direction and evidence of phone profile ties',async()=>{
  const catalog=await loadCatalog();
  const child={slug:'child',name:'ابن',text:'ابن',by:[],refs:[],inApp:true};
  const profile={slug:'parent',battles:[],absentFrom:[],ayat:[],parents:[],spouses:[],siblings:[],cousins:[],companionOf:[],
    children:[{...child,id:'siyar-u#one'},{...child,id:'other#two'}]};
  const rows=baselineRows([profile],[],catalog);
  const ties=rows.filter(r=>r.t==='CHILD_OF');
  expect(ties.map(r=>[r.from,r.to,...r.src])).toEqual([
    ['person:child','person:parent','siyar-u#one'],['person:child','person:parent','other#two'],
  ]);
  const verses=rows.filter(r=>r.t==='REVEALED_ABOUT'&&r.from.startsWith('person:'));
  expect(verses.length).toBeGreaterThan(0);
  for(const verse of verses){
    expect(verse.to).toMatch(/^ayah:/);
    expect(verse.src[0]).toBeTruthy();
    expect(rows.some(r=>r.from===verse.at&&r.t===verse.t&&r.to===verse.to&&r.src[0]===verse.src[0])).toBe(true);
  }
});

it('deduplicates reciprocal marriages and preserves direction and endpoint gaps for parentage',()=>{
  const base:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],evidence:[]};
  const marriage={from:'person:p',to:'person:q',t:'MARRIED',src:['one']};
  const after=index({...base,relations:[{id:'id',kind:'MARRIED',from:'["PERSON","q"]',to:'["PERSON","p"]',evidence:['ref'],qualifiers:[]}],
    entities:['p','q'].map(slug=>({id:JSON.stringify(['PERSON',slug]),kind:'PERSON',attestations:['ref'],facts:[]}))});
  const rows=compareRows('test',[marriage,{...marriage,from:marriage.to,to:marriage.from,src:['two']},
    {...marriage,t:'CHILD_OF',to:'person:r'},{...marriage,t:'CHILD_OF',from:'person:r',to:'person:p'}],index(base),after,[]);
  expect(rows.map(r=>[r.source,r.before,r.after,r.missing])).toEqual([
    ['one, two',false,true,[]],['one',false,false,['person:r']],['one',false,false,['person:r']],
  ]);
});

it('counts a graph-only pair once and excludes reciprocal matches and library readings',()=>{
  const marriage={from:'person:p',to:'person:q',t:'MARRIED',src:['one']};
  const edge:Omit<Graph['relations'][number],'id'>={kind:'MARRIED',from:'["PERSON","q"]',to:'["PERSON","p"]',evidence:['ref'],qualifiers:[]};
  const child={...edge,kind:'CHILD_OF'};
  const graph:Graph={schema:1,target:'research',projection:'integrated',entities:[],evidence:[],relations:[
    {...edge,id:'one'},{...child,id:'two'},{...child,id:'three'},
    {...edge,id:'reading',kind:'HAS_READING',from:'["AYAH","1:1"]',to:'["READING","1:1"]'},
  ]};
  const {extra,outside}=additions([marriage],new Map(),graph,index(graph));
  expect(extra.map(r=>[r.item,r.edges])).toEqual([['person:q → person:p',['two','three']]]);
  expect(outside).toEqual({HAS_READING:1});
});

it('assigns cross-domain links to the glossary owner even when the endpoint belongs elsewhere',()=>{
  const owners=new Map(loadGlossary().map(d=>[d.id,d.domain]));
  expect(domainFor('SPEAKS_IN',owners)).toBe(owners.get('INVOLVED_IN'));
  expect(domainFor('hadith',owners)).toBe('hadith');
  expect(domainFor('RECITED',owners)).toBe(owners.get('RECITED_IN'));
});

it('attributes a gain only to the newly matched baseline record across reordered builds',()=>{
  const link={scope:'Main links',family:'IN_EVENT',item:'event:e → person:p',after:true};
  const other={...link,family:'SPEAKS_IN'};
  const subset=[other,{...link,after:false}];
  expect(markGains([link,other],subset).filter(r=>r.gained).map(r=>r.family)).toEqual(['IN_EVENT']);
  expect(markGains(subset,[link,other]).filter(r=>r.lost).map(r=>r.family)).toEqual(['IN_EVENT']);
  expect(()=>markGains([link,link],subset)).toThrow(/inconsistent/);
});

it('recognizes explicit names in a cited report after a conjunction and excludes partial matches',()=>{
  expect(containsName('منهم خبيب وزيد بن الدثنة ورجل آخر','زيد بن الدثنة')).toBe(true);
  expect(containsName('يزيد بن الدثنة','زيد بن الدثنة')).toBe(false);
  expect(containsName('عمي أنس بن النضر','أنس بن النضر')).toBe(true);
});

it('shows the quoted source of a revelation place without requiring a separate event location',()=>{
  const folders=loadModel('.');
  const units=folders.flatMap(f=>f.units).filter(u=>u.assertions.some(a=>a.predicate==='REVEALED_AT'||a.predicate==='DIED_AT'));
  const {graph}=corpus(folders,units);
  const rows=additions([],new Map(),graph,index(graph)).extra;
  placeDetails(rows,graph);
  const deathPlaces=rows.filter(r=>r.readings?.some(q=>q.basis==='DIED_AT'&&q.citation.startsWith('Siyar ')));
  expect(deathPlaces.length).toBeGreaterThan(0);
  for(const row of deathPlaces) expect(row.reason).toContain('Identified in Siyar');
  const readings=rows.flatMap(r=>r.readings??[]).filter(r=>r.basis==='REVEALED_AT');
  expect(readings.length).toBeGreaterThan(0);
  for(const reading of readings){
    expect(reading.passage.trim()).toBeTruthy();
    expect(reading.citation).toMatch(/\S+ \d+\//);
  }
});

it('matches sourced catalog places even without coordinates and keeps fresh place readings under review',async()=>{
  const {places=[]}=await loadCatalog();
  const graph=placeLayer(places.map(({slug,name,books})=>({slug,name,books})));
  const rows=additions([],new Map(),graph,index(graph)).extra;
  placeDetails(rows,graph);
  expect(rows.some(r=>r.hasPin)).toBe(false);
  const mapped=placeLayer(places);
  const mappedRows=additions([],new Map(),mapped,index(mapped)).extra;
  placeDetails(mappedRows,mapped);
  const pinned=mappedRows.filter(r=>r.hasPin).map(r=>r.item);
  expect(pinned.length).toBeGreaterThan(0);
  expect(new Set(pinned)).toEqual(new Set(places.filter(p=>p.at).map(p=>'place:'+p.slug)));
  const catalog=new Set(places.map(p=>'place:'+p.slug));
  expect(catalog.size).toBeGreaterThan(0);
  expect(new Set(rows.filter(r=>r.reason.includes('Matched the catalog')).map(r=>r.item))).toEqual(catalog);
  for(const row of rows)expect(row.proposed).toBe(row.readings?.some(r=>!r.reused));
  expect(rows.some(r=>r.proposed&&!catalog.has(r.item))).toBe(true);
});

it('keeps type suggestions distinct from accepted facts and explains a deferred classification',()=>{
  expect(eventStatus('story',[],['CONSULTATION']).state).toBe('suggested');
  expect(eventStatus('story',[],[],'The battle is context.')).toMatchObject({state:'deferred',detail:'The battle is context.'});
  expect(eventStatus('story',[],[]).state).toBe('unread');
  expect(eventStatus('story',['CONSULTATION'],[],'Earlier uncertainty').state).toBe('assigned');
});

it('counts profile references to catalog events under the existing event instead of creating a second battle row',()=>{
  const events=new Set(['pledge']),battles=new Set(['expedition']);
  const refs=['event:pledge',profileEvent('pledge',events,battles),profileEvent('expedition',events,battles)];
  expect([...new Set(refs)]).toEqual(['event:pledge','battle:expedition']);
});

it('distinguishes pending and accepted involvement even when both have a graph edge',()=>{
  const base:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],evidence:[]};
  const link={from:'event:e',to:'person:p',t:'IN_EVENT',src:['source']};
  const after=index({...base,relations:[{id:'id',kind:'INVOLVED_IN',from:'["PERSON","p"]',to:'["EVENT","e"]',evidence:['ref'],qualifiers:[]}]});
  const [key]=after.edges.keys();
  for(const decision of ['role','eyewitness']){
    after.reviews.set(key,{decision,reason:'شهد',citation:'source',passage:'رأيت'});
    const [row]=compareRows('Main links',[link],index(base),after,[]);
    expect(row).toMatchObject({after:true,proposed:decision==='role'});
  }
});

import holds from '../../../data/graph/holds/history-link-holds.json';
import links from '../../../data/graph/readings/history-links.json';
import { historyLinks } from '../extraction/historyLinks';
import { keyOf } from '../../../src/lib/knowledge/evidence';

it('shows a corrected participant only in a view with the replacement evidence and preserves the exact gap',()=>{
  const corrections=holds.filter(h=>h.correctedPerson);
  expect(corrections.length).toBeGreaterThan(0);
  for(const h of corrections){
    const input=[{from:'battle:'+h.event,to:'person:'+h.person,t:h.predicate,src:['main']}];
    const base:Graph={schema:1,target:'research',projection:'integrated',relations:[],evidence:[],
      entities:[keyOf('EVENT',h.event),keyOf('PERSON',h.person),keyOf('PERSON',h.correctedPerson!)].map(id=>({
        id,kind:JSON.parse(id)[0],attestations:['source'],facts:[]
      }))};
    const reading=links.filter(r=>r.event===h.event&&r.person===h.correctedPerson&&r.predicate===h.predicate);
    const before=index(base),after=index(historyLinks(base,reading));
    expect(compareRows('Main links',input,before,before,[])[0].correctedPerson).toBeUndefined();
    expect(compareRows('Main links',input,before,after,[])[0]).toMatchObject({
      after:false,correctedPerson:h.correctedPerson,readings:expect.arrayContaining([expect.objectContaining({passage:expect.stringMatching(/\S/)})])
    });
  }
});

it('separates documented battle roles from identity corrections without crediting attendance',()=>{
  const roles=holds.filter(h=>h.predicate==='PARTICIPATED_IN'&&!h.correctedPerson&&
    links.some(r=>r.event===h.event&&r.person===h.person&&r.predicate==='INVOLVED_IN'));
  expect(roles.length).toBeGreaterThan(0);
  for(const {event,person} of roles){
    const input=[{from:'battle:'+event,to:'person:'+person,t:'PARTICIPATED_IN',src:['main']}];
    const base:Graph={schema:1,target:'research',projection:'integrated',relations:[],evidence:[],
      entities:[keyOf('EVENT',event),keyOf('PERSON',person)].map(id=>({id,kind:JSON.parse(id)[0],attestations:['source'],facts:[]}))};
    const evidence=links.filter(r=>r.event===event&&r.person===person&&r.predicate==='INVOLVED_IN');
    const before=index(base),after=index(historyLinks(base,evidence));
    expect(compareRows('Main links',input,before,before,[])[0].modelRole).toBeUndefined();
    const [row]=compareRows('Main links',input,before,after,[]);
    expect(row).toMatchObject({after:false,modelRole:'INVOLVED_IN',proposed:false});
    expect(row.correctedPerson).toBeUndefined();
    expect(row.readings?.map(r=>r.basis).sort()).toEqual(evidence.map(r=>r.basis).sort());
  }
});

it('counts a baseline relationship once and shows both sides of an attendance conflict',()=>{
  const claims=links.filter(r=>r.predicate==='ABSENT_FROM');
  const conflict=claims.find(r=>links.filter(l=>l.person===r.person&&l.event===r.event&&l.predicate==='PARTICIPATED_IN').length>1);
  expect(conflict).toBeDefined();
  const {event,person}=conflict!;
  const input=[{from:'battle:'+event,to:'person:'+person,t:'PARTICIPATED_IN',src:['main']}];
  const base:Graph={schema:1,target:'research',projection:'integrated',relations:[],evidence:[],
    entities:[keyOf('EVENT',event),keyOf('PERSON',person)].map(id=>({id,kind:JSON.parse(id)[0],attestations:['source'],facts:[]}))};
  const readings=links.filter(r=>r.event===event&&r.person===person&&r.predicate!=='INVOLVED_IN');
  const graph=historyLinks(base,readings),after=index(graph);
  const rows=compareRows('Main links',input,index(base),after,[]);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({after:true,conflicting:true,proposed:false});
  expect(rows[0].readings?.map(r=>r.basis).sort()).toEqual(readings.map(r=>r.basis).sort());
  expect(additions(input,new Map(),graph,after).extra.map(r=>r.family)).toEqual(['ABSENT_FROM']);
});

it('counts replacements once across views and keeps unrelated additions for the same endpoints',()=>{
  const row={scope:'Main links',family:'PARTICIPATED_IN',item:'battle:raid → person:a',after:false,
    source:'main',before:false,missing:[],context:false,edges:[],reason:'reviewed'};
  const changed={...row,modelRole:'INVOLVED_IN' as const};
  const corrected={...row,item:'battle:raid → person:b',correctedPerson:'c'};
  const roles=[{...row,after:true,item:'person:a → event:raid',family:'INVOLVED_IN'},
    {...row,after:true,item:'person:c → event:raid'}];
  const other={...roles[0],family:'ABSENT_FROM'};
  const full=[changed,corrected];
  const result=comparisonRows(full,[...roles,other]);
  expect(result.rows.map(r=>r.change)).toEqual(['improved','correction']);
  expect(result.extra).toEqual([{...other,change:'added'}]);
  expect(comparisonRows([],roles,full).extra).toEqual([]);
  expect(comparisonRows([row],[],full).rows[0].change).toBe('missing');
});

it('counts proposals and disputes independently of structural changes',()=>{
  const r={scope:'Main links',family:'IN_EVENT',item:'event:e → person:p',after:false,
    source:'main',before:false,missing:[],context:false,edges:[],reason:'reviewed'};
  const entity={...r,scope:'Entities',after:true};
  const result=comparisonRows([r,{...r,storyCorrection:'Narration only'},entity,
    {...entity,identityChange:'record'},{...entity,identityChange:'correction'},{...entity,proposed:true}],
    [{...entity,disputed:true},{...entity,proposed:true}]);
  expect(result.rows.map(x=>x.change)).toEqual(['missing','correction','matched','record','correction','matched']);
  expect(result.extra.map(x=>x.change)).toEqual(['added','added']);
});

it('retains one structural match across mixed assertions, review metadata and reciprocal order',()=>{
  const graph=peopleFixture(loadModel('.'));
  const edge=graph.relations[0];
  const first=graph.evidence.find(r=>r.evidence.id===edge.evidence[0])!;
  const link={t:'MARRIED',from:'person:'+JSON.parse(edge.from)[1],to:'person:'+JSON.parse(edge.to)[1],src:['first']};
  const reverse={...link,from:link.to,to:link.from,src:['second']};
  const before=index(graph);
  const report=(links=[link,reverse])=>comparisonRows(compareRows('Main links',links,before,index(graph),[]),[]).rows;
  const proposed=report();
  expect(proposed).toMatchObject([{change:'matched',proposed:true,disputed:false,reviewed:false}]);
  const other=structuredClone(first);
  other.evidence.id+='-other';
  other.evidence.assertion.status='DISPUTED';
  const publication={id:'decision',record:other.evidence.id,revision:other.hash};
  graph.evidence.push({...other,publication,review:{...publication,reviewer:'reader',qualification:'editor',date:'2026-12-22'}});
  graph.relations.push({...edge,id:'other',evidence:[other.evidence.id]});
  const mixed=report([reverse,link]);
  expect(mixed).toMatchObject([{change:'matched',proposed:true,disputed:true,reviewed:true}]);
  expect(markGains(mixed,proposed)[0].gained).toBe(false);
  graph.relations.shift();
  expect(report()).toMatchObject([{change:'matched',proposed:false,disputed:true}]);
  graph.evidence=[];
  expect(report()).toMatchObject([{change:'matched',proposed:false,disputed:false,reviewed:false}]);
});

it('distinguishes a role match from a correction and never cites an incidental mention as support elsewhere',()=>{
  const link={t:'IN_EVENT',from:'event:e',to:'person:p',src:['source']};
  const empty:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],evidence:[]};
  const before=index(empty);
  const after=index({...empty,relations:[{id:'role',kind:'INVOLVED_IN',from:keyOf('PERSON','p'),to:keyOf('EVENT','e'),evidence:['ref'],qualifiers:[]}]});
  const [key]=after.edges.keys();
  after.context.set(key,new Set(['unrelated mention']));
  after.reviews.set(key,{decision:'eyewitness',reason:'شهد',citation:'other report',passage:'رأيت'});
  const full=compareRows('Main links',[link],before,after,[]);
  const scoped=compareRows('Main links',[link],before,before,[]);
  markOtherSources(scoped,full);
  expect(comparisonRows(full,[]).rows[0].change).toBe('equivalent');
  expect(comparisonRows(scoped,[]).rows[0]).toMatchObject({change:'missing',elsewhere:['other report']});
  full[0].citations=['supporting assertion'];
  full[0].readings=[{citation:'context only',basis:'',passage:'',reused:true}];
  markOtherSources(scoped,full);
  expect(scoped[0].elsewhere).toEqual(['supporting assertion']);
});

it('groups additional revelation links with the same event and person filters as baseline links',()=>{
  const graph:Graph={schema:1,target:'research',projection:'integrated',entities:[],evidence:[],
    relations:['EVENT','PERSON','GROUP'].map(kind=>({
      id:kind,kind:'REVEALED_ABOUT',from:'["AYAH","49:2"]',to:JSON.stringify([kind,'target']),
      evidence:['ref'],qualifiers:[],
    }))};
  const families=additions([],new Map(),graph,index(graph)).extra.map(row=>row.family);
  expect(families).toEqual(['REVEALED_ABOUT · event','REVEALED_ABOUT · person','REVEALED_ABOUT · group']);
  const owners=new Map([['REVEALED_ABOUT_EVENT','events'],['REVEALED_ABOUT','people']]);
  expect(domainFor(families[0],owners)).toBe('events');
  expect(domainFor(families[1],owners)).toBe('people');
});

it('exports a usable Arabic label for new types and keeps the existing label for a pending type',async()=>{
  const definitions={source:graphGlossary.source,kinds:{PERSON:graphGlossary.kinds.PERSON,EVENT:{types:{}},
    PLACE:{types:{'قرية':'قرية'},graphOnly:['قرية']}}};
  const values=sourceValues(loadGlossary(),{},()=>definitions);
  const groups=[{predicate:'event.type',value:'ILLNESS',uses:[]},{predicate:'place.type',value:'قرية',uses:[]}];
  const queue=reviewQueue(groups,values,loadGlossary(),definitions);
  const pages={rows:[],extra:[],inventory:[],outside:{},phone:'test',main:'test',vocabulary:dashboardVocabulary(queue)};
  const html=readFileSync('scripts/graph/evaluation/coverage.html','utf8').replace('DATA_HERE',JSON.stringify({pages}));
  let download:Blob|undefined;
  const dom=new JSDOM(html,{runScripts:'dangerously',beforeParse(window){
    window.Blob=Blob;
    window.URL.createObjectURL=(blob:Blob)=>{download=blob;return 'blob:test'};
    window.URL.revokeObjectURL=()=>{};
    window.HTMLAnchorElement.prototype.click=()=>{};
  }});
  try{
    const {document}=dom.window;
    expect(document.querySelector('#status option[value=reviewed]')).toBeNull();
    const panel=document.querySelector('#vocabulary')!;
    const submit=panel.querySelector('button')!;
    for(const box of panel.querySelectorAll<HTMLInputElement>('input[type=checkbox]'))box.click();
    const input=panel.querySelector<HTMLInputElement>('input[lang=ar]')!;
    for(const text of ['','Illness','١٢٣','Illness٤','مرض']){
      input.value=text;
      input.dispatchEvent(new dom.window.Event('input'));
      expect(submit.disabled).toBe(text!=='مرض');
    }
    submit.click();
    const approved=approveValues(values,groups,JSON.parse(await download!.text()),definitions);
    expect(approved.kinds.EVENT.types.ILLNESS).toBe('مرض');
    expect(approved.kinds.PLACE.types['قرية']).toBe('قرية');
  }finally{
    dom.window.close();
  }
});

it('keeps source and review status independent of a catalog match for a place',async()=>{
  const {places=[]}=await loadCatalog();
  const graph=placeLayer(places);
  const place=graph.entities.find(e=>e.attestations.every(ref=>graph.witnesses?.some(w=>
    w.id===ref&&'place' in w.payload&&w.payload.reused)))!;
  const record=peopleFixture(loadModel('.')).evidence[0];
  record.evidence.assertion.status='PROPOSED';
  graph.evidence.push(record);
  const prior=place.attestations;
  const report=()=>{
    const after=index(graph);
    const rows=additions([],new Map(),graph,after).extra;
    placeDetails(rows,graph,after);
    return rows.find(r=>r.evidence?.includes(record.evidence.id))!;
  };
  place.attestations=[record.evidence.id,...prior];
  expect(report()).toMatchObject({proposed:true,reviewed:false});
  place.attestations=[record.evidence.id];
  expect(report().reason).not.toContain('reviewed passage');
  record.evidence.assertion.status='DISPUTED';
  const publication={id:'decision',record:record.evidence.id,revision:record.hash};
  graph.evidence[0]={...record,publication,review:{...publication,reviewer:'reader',qualification:'editor',date:'2026-12-22'}};
  expect(report()).toMatchObject({proposed:false,disputed:true,reviewed:true});
});

it('displays links in graph direction for both baseline and additional readings',()=>{
  const empty=index({schema:1,target:'research',projection:'integrated',entities:[],relations:[],evidence:[]});
  const links=[
    ['event:raid','TOLD_IN','hadith:bukhari:1',['raid','Bukhari 1']],
    ['battle:raid','event.place','place:town',['raid','town']],
    ['event:raid','REVEALED_ABOUT','ayah:1:1',['Ayah 1:1','raid']],
    ['person:companion','REVEALED_ABOUT','ayah:1:1',['Ayah 1:1','companion']],
    ['battle:raid','PARTICIPATED_IN','person:companion',['companion','raid']],
  ] as const;
  const pages={rows:[],extra:[],displayNames:{},inventory:[],outside:{},phone:'test',main:'test'};
  const html=readFileSync('scripts/graph/evaluation/coverage.html','utf8').replace('DATA_HERE',JSON.stringify({pages}));
  const dom=new JSDOM(html,{runScripts:'dangerously'});
  try{
    const describe=dom.window.describe;
    for(const [from,t,to,expected] of links){
      const [row]=compareRows('Main links',[{from,t,to,src:['test']}],empty,empty,[]);
      expect(describe(row,false).slice(1)).toEqual(expected);
      if(t==='PARTICIPATED_IN')expect(describe({...row,correctedPerson:'other'},true).slice(1)).toEqual(['other','raid']);
    }
    expect(describe({scope:'Main links',extra:true,family:'HAPPENED_AT',item:'event:raid → place:town'},true).slice(1)).toEqual(['raid','town']);
  }finally{
    dom.window.close();
  }
});

it('counts a matched entity once under each property status without changing its identity status',()=>{
  const first=peopleFixture(loadModel('.')).evidence[0].evidence;
  first.assertion.predicate='event.year';
  first.assertion.status='PROPOSED';
  const second=structuredClone(first);
  second.id='other';
  second.assertion.id='other';
  second.assertion.status='DISPUTED';
  const claims=new Map([first,second].map(record=>[record.id,record]));
  const facts=[{id:'year',predicate:'EVENT_DATE',role:'year',value:6,evidence:[first.id,second.id] as const}];
  const reviewed=new Set([second.id]);
  const scoped=propertyDetails(facts,claims,reviewed,new Set([second.id]));
  expect(scoped.propertyStatus).toEqual({proposed:false,disputed:true,reviewed:true});
  expect(scoped.properties).toHaveLength(1);
  expect(scoped.properties[0]).toContain('#other');
  const row={scope:'Entities',family:'battle',item:'battle:example',source:'source',after:true,change:'matched',
    reason:'match',missing:[],...propertyDetails(facts,claims,reviewed)};
  const pages={rows:[row],extra:[],displayNames:{},inventory:[],outside:{},phone:'test',main:'test'};
  const html=readFileSync('scripts/graph/evaluation/coverage.html','utf8').replace('DATA_HERE',JSON.stringify({pages}));
  const dom=new JSDOM(html,{runScripts:'dangerously'});
  try{
    const {document}=dom.window;
    for(const label of ['Proposed','Disputed','Reviewed']){
      const status=label.toLowerCase();
      const option=document.querySelector('#status option[value="'+status+'"]');
      expect(option?.textContent).toContain('· 1');
      dom.window.select(status);
      expect(document.querySelector('#list')?.textContent).toContain(label+' property');
      expect(document.querySelector('#list .expand')?.textContent).toBe('Match');
    }
    expect(document.querySelector('#status option[value=unavailable]')?.textContent).toContain('· 0');
  }finally{
    dom.window.close();
  }
});

it('distinguishes an objection to a reading from one to a report supporting it',()=>{
  const unit='siyar-sira-sanah-5',assertion='a_khandaq_year_2';
  const {folder,file:original}=unitLookup(loadModel('.'))(unit)!;
  const file=structuredClone(original);
  const claim=file.assertions.find(a=>a.id===assertion)!;
  const show=()=>{
    const record=resolveEvidence({unit,assertion,predicate:'event.year'},unitLookup([{...folder,units:[file]}]));
    const fact={id:'year',predicate:'EVENT_DATE',role:'year',value:4,evidence:[record.id] as const};
    const [line]=propertyDetails([fact],new Map([[record.id,record]]),new Set()).properties;
    expect(line).toContain(record.reportJudgments![0].verdict.quotes[0].raw);
    return line;
  };
  expect(show()).toContain('Author set aside this reading');
  file.reportJudgments=[{judgment:'st_11',effect:'SET_ASIDE',target:{kind:'report'},report:'r_5'}];
  expect(show()).toContain('Author set aside report r_5 (support unresolved)');
  claim.supportRoutes=[['st_5','st_6'],['st_7']];
  expect(show()).toContain('Author set aside report r_5 (some support routes)');
  claim.supportRoutes=[claim.restsOn];
  expect(show()).toContain('Author set aside report r_5 (all support routes)');
});

it('includes disputed epithets without transferring a relationship status to a derived name',()=>{
  const record=peopleFixture(loadModel('.')).evidence[0].evidence;
  record.assertion.status='DISPUTED';
  record.assertion.predicate='name.laqab';
  const claims=new Map([[record.id,record]]);
  const fact={id:'title',predicate:'LAQAB',value:'لقب',evidence:[record.id] as const};
  expect(propertyDetails([fact],claims,new Set()).propertyStatus?.disputed).toBe(true);
  record.assertion.predicate='CHILD_OF';
  expect(propertyDetails([{...fact,predicate:'NAME',role:'full'}],claims,new Set()).propertyStatus).toBeUndefined();
});
