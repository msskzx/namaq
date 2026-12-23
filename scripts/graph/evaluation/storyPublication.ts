import { referencePublication } from '../assembly/referencePublication';
import { readFileSync,writeFileSync } from 'node:fs';
import { siraQuestions } from '../../../shared/quiz/sira';
import { givesAway } from '../../../shared/quiz/giveaway';
import { virtuePublication } from '../assembly/virtuePublication';
import { battleQuiz } from '../assembly/battleQuiz';
import { recitationQuiz,revelationQuiz,sequenceQuiz } from '../assembly/siraQuiz';
import { yearsName } from '../../../shared/quiz/yearsName';
import type { AppBattle } from '../../../shared/battles/battle';
import type { AppStory } from '../../../shared/stories/story';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Policy } from '../../../src/lib/knowledge/publication';
import { canonical,openPackage } from '../assembly/package';
import { storyPublication } from '../assembly/storyPublication';
import { compareRosters } from './eventReader';
import { rosterPublication } from '../assembly/rosterPublication';
import { compareProfiles } from './biographies';
import { historyPublication,historyWitnesses } from '../assembly/historyPublication';
import type { AppPerson } from '../../../shared/tarajim';
import { storyLinks } from '../assembly/storyLinks';
import { jsonWriter } from '../writers/json';

const root='.cache/graph/evaluation/';
const {graph,build}=openPackage('.cache/graph/research/pages',jsonWriter,'research');
const dashboard=JSON.parse(readFileSync(root+'pages-coverage.json','utf8'));
if(dashboard.reuse!==build)throw Error('dashboard build mismatch');
const file=process.argv[2];
const policy:Policy=file?JSON.parse(readFileSync(file,'utf8')):{target:'prod',publications:[],reviews:[]};
if(policy.target!=='prod')throw Error('expected production policy');
const production=storyPublication(graph,policy);
const {revisions,missing,excluded,reader:prod}=production;
const live=historyPublication(graph,production,policy);
const publications=[...revisions,...production.books.revisions].map(({record,revision})=>({id:keyOf('rehearsal',record),record,revision}));
const previewPolicy:Policy={target:'preview',publications,reviews:policy.reviews};
const selection=storyPublication(graph,previewPolicy);
const {reader:preview}=selection;
const historyInputs=[...graph.evidence.map(r=>({id:r.evidence.id,hash:r.hash})),
  ...historyWitnesses(graph,selection)].map(({id,hash})=>({
  id:keyOf('rehearsal',id),record:id,revision:hash,
}));
const history=historyPublication(graph,selection,{...previewPolicy,publications:historyInputs});
const placements=[...history.revisions,...history.passageRevisions].map(r=>({...r,id:keyOf('rehearsal',r.record)}));
const {reader}=historyPublication(graph,selection,{...previewPolicy,publications:[...historyInputs,...placements]});
const profiles:AppPerson[]=JSON.parse(readFileSync('shared/data/tarajim/people.json','utf8'));
const virtueInputs=virtuePublication(history,selection.books,previewPolicy).revisions;
const virtuePreview=virtuePublication(history,selection.books,{...previewPolicy,publications:virtueInputs.map(r=>({...r,id:keyOf('rehearsal',r.record)}))});
const virtueProd=virtuePublication(live,production.books,policy);
const expectedVirtues=new Map(profiles.flatMap(p=>p.virtues.map(f=>[keyOf(p.slug,f.id!),f] as const)));
const virtueChanges=[];
const quoteText=(value:unknown)=>canonical(JSON.parse(JSON.stringify(value)));
for(const {person,ref,sahih,passages,by,isnad} of virtuePreview.rows){
  const e=reader.source(ref).evidence!;
  const id=keyOf(JSON.parse(person)[1],e.unit.id+'#'+e.assertion.id);
  const fact=expectedVirtues.get(id);
  expectedVirtues.delete(id);
  const value=reader.properties(person).find(f=>f.ref===ref&&f.predicate==='virtue')?.value;
  const pages=[...new Set(passages.map(span=>{
    const q=e.citations.find(c=>c.id===span)!;
    return q.volume+'/'+q.page;
  }))];
  if(!fact)virtueChanges.push({id,reason:'extra'});
  else if(typeof value!=='string'||value.replace(/,/g,'،')!==fact.text)virtueChanges.push({id,reason:'text'});
  else if(canonical(by)!==canonical(fact.by)||isnad!==fact.isnad)virtueChanges.push({id,reason:'attribution',by,expected:fact.by,chain:isnad!==fact.isnad});
  else if(quoteText(sahih.map(r=>r.quote))!==quoteText(fact.sahih??[]))virtueChanges.push({id,reason:'Sahih'});
  else if(canonical(pages)!==canonical(fact.refs.map(q=>q.volume+'/'+q.page)))virtueChanges.push({id,reason:'pages'});
}
for(const id of expectedVirtues.keys())virtueChanges.push({id,reason:'missing'});
const virtues={selected:virtuePreview.rows.length,held:virtuePreview.held.length,prod:virtueProd.rows.length,
  withSahih:virtuePreview.rows.filter(r=>r.sahih.length).length,changes:virtueChanges.length};
const comparison=compareProfiles(reader,profiles);
const missingProfiles=profiles.filter(p=>!reader.people.get(keyOf('PERSON',p.slug))?.profile).map(p=>p.slug);
const directoryChanges=reader.directory.flatMap(({id,name,number,unit},index)=>{
  const p=profiles[index];
  return p&&id===keyOf('PERSON',p.slug)&&name===p.name&&unit===p.entry.unit&&number===p.entry.number?[]:[{id,index,expected:p?.slug}];
});
const namePassages=profiles.flatMap(p=>[p.fullName,...p.otherNames??[]].flatMap(f=>{
  if(!f)return [];
  const account=reader.people.get(keyOf('PERSON',p.slug))?.profile?.accounts.find(a=>{
    const e=reader.source(a.ref).evidence!;
    return e.unit.id+'#'+e.assertion.id===f.id;
  });
  const pages=[...new Set(account?.passages.map(q=>q.volume+'/'+q.page))];
  return [{slug:p.slug,id:f.id,pages,matched:canonical(pages)===canonical(f.refs.map(q=>q.volume+'/'+q.page)),
    sameText:typeof account?.value==='string'&&account.value.replace(/,/g,'،')===f.text}];
}));
const passageChanges=namePassages.filter(p=>!p.matched||!p.sameText);
const nameChanges=profiles.flatMap(p=>{
  const profile=reader.people.get(keyOf('PERSON',p.slug))?.profile;
  if(!profile)return [];
  const actual=profile.accounts.map(({ref})=>{
    const e=reader.source(ref).evidence!;
    return e.unit.id+'#'+e.assertion.id;
  });
  const expected=[p.fullName,...p.otherNames??[]].map(f=>f?.id);
  return canonical(actual)===canonical(expected)?[]:[{slug:p.slug,actual,expected}];
});
const changedAccounts=nameChanges.filter(({actual,expected})=>canonical(actual)!==canonical(expected));
const people=new Set([...reader.people].filter(([,p])=>!p.attributedOnly).map(([id])=>id));
const endpoints=new Set([...people,...selection.books.destinations.keys()]);
const battles:AppBattle[]=JSON.parse(readFileSync('shared/data/battles/battles.json','utf8'));
const rosterInputs=rosterPublication(graph,people,previewPolicy).revisions.map(r=>({...r,id:keyOf('rehearsal',r.record)}));
const roster=rosterPublication(graph,people,{...previewPolicy,publications:[...historyInputs,...rosterInputs]});
const rosterCheck=compareRosters(roster.reader,battles,dashboard.rows);
const books=[...selection.books.destinations.values()];
const destinations={verses:books.filter(b=>'address' in b.payload).length,hadiths:books.filter(b=>'hadith' in b.payload).length,
  prod:production.books.destinations.size};
const rosterSummary={battles:battles.length,compared:rosterCheck.compared,changes:rosterCheck.roster.length,
  decisions:rosterCheck.decisions.length,sources:rosterCheck.rosterSources,held:roster.held.length};

const subjects=new Set(graph.relations.filter(r=>r.kind==='REVEALED_ABOUT').flatMap(r=>r.evidence));
const assertions=graph.evidence.filter(e=>subjects.has(e.evidence.id)).map(({evidence,hash})=>({
  id:keyOf('rehearsal',evidence.id),record:evidence.id,revision:hash,
}));
const pending=storyLinks(graph,selection,endpoints,{...previewPolicy,publications:assertions});
const decisions=pending.revisions.map(r=>({...r,id:keyOf('rehearsal',r.record)}));
const linked=storyLinks(graph,selection,endpoints,{...previewPolicy,publications:[...assertions,...decisions]});
const withoutAssertions=storyLinks(graph,selection,endpoints,{...previewPolicy,publications:decisions});
const rows=[...linked.reader.outgoing.values()].flat();
for(const row of rows){
  if(!linked.reader.incoming.get(row.to)?.includes(row))throw Error('missing reverse link '+row.id);
}
const covered=new Set(dashboard.rows.filter((r:{scope:string})=>r.scope==='Main links').flatMap((r:{edges:string[]})=>r.edges));
const originalReports=new Set(preview.stories.flatMap(s=>s.reports.map(r=>r.witness)));
const support=new Set(originalReports);
for(const {id,payload} of graph.witnesses??[]){
  if('story' in payload&&originalReports.has(keyOf('canonical',payload.story)))support.add(id);
}
const visibleEdges=new Set(rows.map(r=>r.id));
const absent=graph.relations.filter(r=>r.kind!=='TOLD_IN'&&r.evidence.some(id=>support.has(id))&&!visibleEdges.has(r.id)).map(r=>r.id);
const outside=rows.filter(r=>!covered.has(r.id)).map(r=>r.id);
const storyEdges={
  absent:absent.length,withoutAssertionsHeld:withoutAssertions.held.length,
  byKind:Object.fromEntries([...Map.groupBy(rows,r=>r.kind)].map(([k,g])=>[k,g.length])),
  dashboard:rows.filter(r=>covered.has(r.id)).length,selected:rows.length,
  proofs:linked.revisions.length,held:linked.held.length,excluded:linked.excluded.length,
};
const baseline:AppStory[]=JSON.parse(readFileSync('shared/data/events/stories.json','utf8'));
const before=baseline.map(s=>keyOf('EVENT',s.slug));
const spacing:string[]=[];
const changes=baseline.flatMap((s,i)=>{
  const row=preview.stories[i];
  const passages=s.reports.map(r=>r.moments.map(m=>[m.title,m.text]));
  const current=row?.reports.map(r=>r.moments.map(m=>[m.title,m.text]));
  if(row?.event!==before[i]||row.reports[0].name!==s.name)return [s.slug];
  if(canonical(passages)===canonical(current))return [];
  const spaced=(text:string)=>text.replace(/\s+/gu,' ');
  if(canonical(passages.map(r=>r.map(([title,t])=>[title,spaced(t)])))!==
    canonical(current?.map(r=>r.map(([title,t])=>[title,spaced(t)]))))return [s.slug];
  spacing.push(s.slug);
  return [];
});
const links=[...preview.byEvent.values()].flat();
for(const link of links){
  if(!preview.byReport.get(link.to)?.includes(link))throw Error('missing reverse link '+link.id);
}
const sira=siraQuestions(()=>0.42);
const evidenceChecks=sira.filter(q=>!q.key.startsWith('SIRA:next:')).map(q=>{
  const [,kind,slug,...address]=q.key.split(':');
  const event=keyOf('EVENT',slug);
  const answer=q.choices.find(c=>c.value===q.correctAnswer)!.labelArabic;
  const row={kind,key:q.key};
  if(kind==='year'){
    const year=reader.battleYears.get(event);
    if(!year){
      const accounts=reader.yearAccounts.get(event);
      const heading=reader.passages.get(event);
      if(typeof heading?.value==='number'&&yearsName([heading.value])===answer)return {...row,reason:undefined};
      const dates=accounts?.filter(y=>!y.setAside).map(y=>y.year);
      if(dates&&dates.every(d=>typeof d==='number')&&new Set(dates).size===2&&dates.some(y=>yearsName([y])===answer))return {...row,reason:undefined};
      return {...row,reason:accounts?'requires attributed accounts':'no selected date',accounts};
    }
    for(const y of year.years)reader.source(y.ref);
    return {...row,reason:yearsName([year.year])===answer?undefined:'year differs'};
  }
  if(kind==='place'){
    const places=reader.battlePlaces.filter(p=>p.event===event);
    if(places.length!==1)return {...row,reason:'no unique place'};
    const [place]=places;
    for(const ref of [...place.refs,...place.facts.flatMap(f=>f.evidence)])reader.source(ref);
    return {...row,reason:place.facts.some(f=>f.predicate==='name.full'&&f.value===answer)?undefined:'place differs'};
  }
  const from=address.join(':');
  const expected=baseline.find(s=>s.slug===slug)?.ayat.find(v=>v.from===from&&
    (kind==='recited'?v.label.startsWith('ما قرأه'):kind==='revealed'&&v.about));
  if(!expected)return {...row,reason:'unknown question input'};
  const matched=linked.reader.verseInputs.some(p=>p.event===event&&p.verse.from===from&&p.verse.to===expected.to&&
    (kind==='revealed'?p.verse.kind==='REVEALED_ABOUT'&&p.verse.about===expected.about?.slug:
      p.verse.kind==='RECITED'&&(!expected.others?.length||'others' in p.verse&&p.verse.others?.length===expected.others.length)));
  return {...row,reason:matched?undefined:'verse range, subject or alternate report differs'};
});
const quizHolds=evidenceChecks.filter(c=>c.reason);
const questions=sira.filter(q=>q.key.startsWith('SIRA:next:'));
if(!questions.length)throw Error('missing baseline questions');
const quizChanges=[];
const giveaway=[];
const normalize=(question:unknown)=>canonical(JSON.parse(JSON.stringify(question,(_,v)=>
  typeof v==='string'?v.replace(/\s+/gu,' '):v)));
const heldDates=new Set(quizHolds.filter(h=>h.kind==='year').map(h=>h.key));
const referenceRows=referencePublication(graph,selection.books,previewPolicy).revisions;
const references=referencePublication(graph,selection.books,{...previewPolicy,publications:referenceRows.map(r=>({...r,id:keyOf('rehearsal',r.record)}))});
const revealed=revelationQuiz(selection,linked,reader,()=>0.42,references);
const heldSubjects=new Set(revealed.held.map(r=>r.key));
for(const key of [...heldDates,...heldSubjects])quizChanges.push({key,reason:'unexpected hold'});
const extraCitations=new Set<string>();const battleChoiceChanges=new Set<string>();
const battleQuestions=battleQuiz(reader,()=>0.42);
const yearLabels=new Set(battleQuestions.filter(q=>q.key.startsWith('SIRA:year:')).map(q=>q.choices.find(c=>c.value===q.correctAnswer)!.labelArabic));
for(const seed of [0.01,0.42,0.99]){
  const phone=siraQuestions(()=>seed);
  const subjects=new Map(phone.filter(q=>q.key.startsWith('SIRA:revealed:')&&!heldSubjects.has(q.key)).map(q=>[q.key,q]));
  for(const q of revelationQuiz(selection,linked,reader,()=>seed,references).questions){
    const before=subjects.get(q.key);
    subjects.delete(q.key);
    const reason=givesAway(q);
    if(reason)giveaway.push({seed,key:q.key,reason});
    const answer=(question:typeof q)=>question.choices.find(c=>c.value===question.correctAnswer)?.labelArabic;
    if(!before||before.promptArabic!==q.promptArabic||answer(before)!==answer(q)||
      before.sources?.some(r=>!q.sources?.some(s=>normalize(r)===normalize(s))))
      quizChanges.push({seed,key:q.key,reason:'revelation prompt, answer or source differs'});
    if((q.sources?.length??0)>(before?.sources?.length??0))extraCitations.add(q.key);
  }
  for(const key of subjects.keys())quizChanges.push({seed,key,reason:'missing revelation question'});
  const remaining=new Map(phone.filter(q=>/^SIRA:(year|place):/.test(q.key)&&!heldDates.has(q.key)).map(q=>[q.key,q]));
  for(const q of battleQuiz(reader,()=>seed)){
    const before=remaining.get(q.key);
    remaining.delete(q.key);
    if(!before){
      quizChanges.push({seed,key:q.key,reason:'unexpected battle question'});
      continue;
    }
    const reason=givesAway(q);
    if(reason)giveaway.push({seed,key:q.key,reason});
    const answer=(question:typeof q)=>question.choices.find(c=>c.value===question.correctAnswer)?.labelArabic;
    if(q.key==='SIRA:year:banu-al-mustaliq'){
      const quotes=q.sources?.map(s=>s.quote).join(' ')??'';
      if(answer(q)!==yearsName([5,6])||!quotes.includes('ابن إسحاق')||!quotes.includes('ابن شهاب وعروة')||
        q.choices.some(c=>c.value!==q.correctAnswer&&/(^| )[٥٦]( |$)/.test(c.labelArabic)))
        quizChanges.push({seed,key:q.key,reason:'unattributed or ambiguous years'});
      continue;
    }
    if(q.key==='SIRA:year:jamal'){
      if(answer(q)!==answer(before)||q.promptArabic!==before.promptArabic||!q.sources?.some(s=>s.quote?.includes('ست وثلاثين وقعة الجمل')))
        quizChanges.push({seed,key:q.key,reason:'missing date heading'});
      continue;
    }
    if(q.promptArabic!==before.promptArabic||answer(q)!==answer(before)||normalize(q.sources)!==normalize(before.sources))
      quizChanges.push({seed,key:q.key,reason:'battle prompt, answer or source differs'});
    if(normalize(q.choices)!==normalize(before.choices))battleChoiceChanges.add(q.key);
    if(q.key.startsWith('SIRA:year:')&&q.choices.some(c=>!yearLabels.has(c.labelArabic)))
      quizChanges.push({seed,key:q.key,reason:'unselected year choice'});
  }
  for(const key of remaining.keys())quizChanges.push({seed,key,reason:'missing battle question'});
  const expected=new Map(phone.filter(q=>/^SIRA:(next|recited):/.test(q.key)).map(q=>[q.key,q]));
  for(const question of [...sequenceQuiz(preview,()=>seed),...recitationQuiz(selection,linked,()=>seed)]){
    const before=expected.get(question.key);
    if(!before||normalize(before)!==normalize(question))quizChanges.push({seed,key:question.key,reason:before?'changed':'extra'});
    expected.delete(question.key);
    const reason=givesAway(question);
    if(reason)giveaway.push({seed,key:question.key,reason});
  }
  for(const key of expected.keys())quizChanges.push({seed,key,reason:'missing'});
}
const visible=new Set(prod.stories.map(s=>s.event));
const held=before.filter(event=>!visible.has(event));
const pages=new Map(reader.timeline.map(({event,when})=>[event,when.kind==='before'?'before':when.year]));
const timelineChanges=baseline.filter(s=>{
  const page=pages.get(keyOf('EVENT',s.slug));
  return canonical(s.when?.pages??[])!==canonical(page===undefined?[]:[page]);
}).map(s=>s.slug);
const historySummary={people:reader.people.size,attributedOnly:[...reader.people.values()].filter(p=>p.attributedOnly).length,profiles:reader.directory.length,namePassages:namePassages.length,passageChanges:passageChanges.length,directoryChanges:directoryChanges.length,nameChanges:nameChanges.length,
  baseline:comparison.people,missingProfiles:missingProfiles.length,referenceChanges:comparison.changes.length,
  placed:pages.size,undated:baseline.length-pages.size,timelineChanges:timelineChanges.length,
  prodPeople:live.reader.people.size,prodPlacements:live.reader.timeline.length};
const summary={virtues,revelationQuestions:revealed.questions.length,heldSubjects:revealed.held,extraCitations:[...extraCitations],battleQuestions:battleQuestions.length,battleChoicesChanged:battleChoiceChanges.size,quizInputs:{checked:evidenceChecks.length,holds:quizHolds},destinations,roster:rosterSummary,history:historySummary,storyEdges,baseline:before.length,preview:preview.stories.length,reviewed:preview.stories.filter(s=>s.reviewed).length,
  reports:preview.stories.reduce((n,s)=>n+s.reports.length,0),links:links.length,missing:missing.length,
  sequenceInputs:preview.sequenceInputs.length,questions:questions.length,recitations:recitationQuiz(selection,linked,()=>0.42).length,giveaway:giveaway.length,quizChanges:quizChanges.length,spacing:spacing.length,changes:changes.length,prod:prod.stories.length,held:held.length};
writeFileSync(root+'story-publication.json',JSON.stringify({build,main:dashboard.main,policy:file??'no carryover',
  summary,virtueChanges,virtueHolds:virtuePreview.held,passageChanges,directoryChanges,nameChanges,battleChoiceChanges:[...battleChoiceChanges],evidenceChecks,rosterCheck,rosterHeld:roster.held,comparison,missingProfiles,timelineChanges,placementRevisions:history.revisions,prodHeld:live.held,prodExcluded:live.excluded,absent,outside,withoutAssertions:withoutAssertions.held,linkHolds:linked.held,linkRevisions:linked.revisions,changes,giveaway,quizChanges,spacing,held,missing,revisions,excluded},null,2)+'\n');
console.log(JSON.stringify({build,...summary}));
const lineageChange=(slug:string,id:string|undefined)=>slug==='suhail-ibn-amr'&&id==='siyar-v4-23-abu-jandal#a_aj_name';
const unexpectedPassages=passageChanges.filter(p=>!lineageChange(p.slug,p.id)&&
  !(p.matched&&p.id==='siyar-v4-77-ibn-umm-maktum#a_13'));
if(virtueChanges.length||unexpectedPassages.length||changedAccounts.some(c=>!lineageChange(c.slug,c.expected[0])||
  canonical(c.actual)!==canonical(['siyar-v4-25-suhail#a_su_name']))||directoryChanges.length||giveaway.length||roster.held.length||rosterCheck.roster.length||missingProfiles.length||timelineChanges.length||absent.length||linked.held.length||linked.excluded.length||missing.length||quizChanges.length||changes.length||before.length!==preview.stories.length)process.exitCode=1;
