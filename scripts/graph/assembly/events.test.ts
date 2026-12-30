import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { checkedEntities } from '../../../src/lib/model/checkInputs';
import { openDatabase } from '../../../src/lib/model/database';
import { unitLookup } from '../../../src/lib/model/review';
import { keyOf, resolveEvidence } from '../../../src/lib/knowledge/evidence';
import { STORY_WHEN } from '../../../src/lib/catalog/storyWhen';
import { corpus } from './corpus';
import { siyarSources } from './siyarSources';
import { eventIndex } from './events';
import { storyIndex } from './stories';
import { savedStories } from '../extraction/savedStories';

it('reproduces story placement, preserves textual dates and refuses unresolved rival years',()=>{
  const folders=loadModel('.');
  const {graph}=corpus(folders,folders.flatMap(f=>f.units));
  graph.stories=storyIndex(savedStories());
  const events=new Map(eventIndex(graph).map(e=>[e.event,e]));
  expect(graph.stories.some(s=>events.get(s.event)?.when)).toBe(true);
  expect(graph.stories.some(s=>!events.get(s.event)?.when)).toBe(true);
  for(const {event} of graph.stories){
    const expected=STORY_WHEN[JSON.parse(event)[1]];
    const {when}=events.get(event)!;
    expect(when?.kind).toBe(expected?.kind);
    if(!expected)continue;
    if('slug' in expected){
      const source=keyOf('EVENT',expected.slug);
      const years=events.get(source)!.years.filter(r=>!r.setAside);
      expect(years.length).toBeGreaterThan(0);
      expect(when).toMatchObject({event:source,year:years[0].year});
    }else if('year' in expected)expect(when).toMatchObject({year:expected.year});
  }
  const readings=[...events.values()].flatMap(e=>e.years);
  const text=graph.entities.flatMap(e=>e.facts).filter(f=>f.predicate==='EVENT_DATE'&&f.role==='year'&&typeof f.value==='string');
  expect(text.length).toBeGreaterThan(0);
  for(const fact of text)for(const ref of fact.evidence)
    expect(readings).toContainEqual(expect.objectContaining({ref,year:fact.value}));
  const used=[...events.values()].flatMap(({when})=>when?.kind==='battle'?[when.event]:[]);
  const rival=used.flatMap(id=>events.get(id)!.years).find(r=>r.disputed&&r.setAside)!;
  const claim=graph.evidence.find(r=>r.evidence.id===rival.ref)!.evidence;
  claim.reportJudgments=[];
  expect(()=>eventIndex(graph)).toThrow(/unresolved story year/);
});

it('keeps a rival year open unless the author sets aside all its support',async()=>{
  const unit='siyar-sira-sanah-5',assertion='a_khandaq_year_2';
  const {folder,file:original}=unitLookup(loadModel('.'))(unit)!;
  const file=structuredClone(original);
  const claim=file.assertions.find(a=>a.id===assertion)!;
  const lookup=unitLookup([{...folder,units:[file]}]);
  const reading=()=>{
    const evidence=resolveEvidence({unit,assertion,predicate: 'EVENT_DATE'},lookup);
    const fact={id:'year',predicate:'EVENT_DATE',role:'year',value:4,evidence:[evidence.id] as const};
    const [event]=eventIndex({schema:1,projection:'fixture',target:'research',relations:[],
      entities:[{id:evidence.subject.key,kind:'EVENT',facts:[fact],attestations:[evidence.id]}],
      evidence:[{evidence,hash:'fixture'}]});
    return event.years[0];
  };
  expect(reading().setAside).toBe(true);
  file.reportJudgments=[{judgment:'st_11',effect:'SET_ASIDE',target:{kind:'report'},report:'r_5'}];
  expect(reading()).toMatchObject({disputed:true,setAside:false});
  claim.supportRoutes=[['st_5','st_6'],['st_7']];
  expect(reading()).toMatchObject({disputed:true,setAside:false});
  claim.supportRoutes=[claim.restsOn];
  expect(reading().setAside).toBe(true);
  claim.supportRoutes=[['st_5','st_6'],['st_7']];
  const entities=await checkedEntities();
  const compare=(expected:boolean)=>{
    const {db}=openDatabase([{...folder,units:[file]}],entities);
    try {
      expect(reading().setAside).toBe(expected);
      const row=db.prepare('SELECT n,set_aside FROM event_fact WHERE assertion=?').get(assertion)!;
      expect(row.set_aside).toBe(Number(expected));
      expect(db.prepare('SELECT statement FROM event_fact_quote WHERE n=?').all(row.n).map(q=>q.statement)).toContain('st_11');
    } finally { db.close(); }
  };
  compare(false);
  const evidence=resolveEvidence({unit,assertion,predicate: 'EVENT_DATE'},lookup);
  expect(siyarSources([evidence])).toContainEqual(expect.objectContaining({
    by:expect.stringContaining('حكم المؤلف على الرواية'),quote:expect.any(String),
  }));
  file.spans.push({...file.spans.find(s=>s.id==='sp_10')!,id:'same'});
  file.statements.push({...file.statements.find(s=>s.id==='st_7')!,id:'copy',spans:['same']});
  file.reportJudgments.push({judgment:'st_11',effect:'WEAK',target:{kind:'statements',ids:['copy']},report:'r_6'});
  compare(true);
});

it('shows the judged passage and scope for partial and attribution judgments in quiz sources',()=>{
  const unit='siyar-sira-sanah-5',assertion='a_khandaq_year_2';
  const {folder,file:original}=unitLookup(loadModel('.'))(unit)!;
  const file=structuredClone(original);
  const lookup=unitLookup([{...folder,units:[file]}]);
  file.reportJudgments=[
    {judgment:'st_11',effect:'AFFIRM',report:'r_5',target:{kind:'statements',ids:['st_5']}},
    {judgment:'st_11',effect:'AFFIRM',report:'r_5',target:{kind:'attribution',mention:'m_4'}},
  ];
  const evidence=resolveEvidence({unit,assertion,predicate:'EVENT_DATE'},lookup);
  const sources=siyarSources([evidence]);
  const part=sources.find(s=>s.by?.includes('هذا الجزء من الرواية'));
  const attribution=sources.find(s=>s.by?.includes('نسبة القول'));
  expect(part?.quote).toBeTruthy();
  expect(attribution?.quote).toBe(part?.quote);
  expect(part?.by).toContain('موسى بن عقبة');
  expect(part?.by).not.toContain('عروة');
  expect(attribution?.by).toContain('عروة');
});
