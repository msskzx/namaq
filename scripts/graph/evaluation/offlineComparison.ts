import {checkDirectory} from './checkDirectory';
import { quizReferences } from './quizReferences';
import { kunyaFacts,laqabFacts } from '../../../shared/tarajimNames';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { compareBiographies } from './biographies';
import { historyReader } from './historyReader';
import { virtueQuestions } from '../../../shared/quiz/tarajim';
import type { AppPerson } from '../../../shared/tarajim';
import type { virtueQuiz } from '../assembly/virtueQuiz';
import { deepStrictEqual as equal,ok } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { compareDictionaries } from './dictionaryComparison';
import { compareTafsir } from './tafsirComparison';
import { compareQuran } from './quranComparison';
import { compareSahih } from './sahihComparison';
import { compareStorySearch } from './storySearch';

function compareNames(db:DatabaseSync,people:AppPerson[]){
  const reader=historyReader(db);
  const titles:string[]=[];
  const names={kunya:kunyaFacts(people),laqab:laqabFacts(people)};
  for(const [kind,rows] of Object.entries(names))for(const {person,fact} of rows){
    const property=reader.properties(keyOf('PERSON',person.slug)).find(f=>
      f.predicate==='name.'+kind&&JSON.parse(f.ref).slice(1).join('#')===fact.id);
    ok(property,fact.id);
    const source=reader.source(property.ref);
    ok('evidence' in source);
    const {citations}=source.evidence;
    for(const ref of fact.refs)ok(citations.some(c=>c.volume===ref.volume&&c.page===ref.page),fact.id);
    ok(citations.some(c=>c.raw.includes(fact.text)),fact.id);
    if(property.value!==fact.text)titles.push(property.ref);
  }
  return {kunya:names.kunya.length,laqab:names.laqab.length,titles};
}

function compareOffline(dir:string){
  const dashboard=JSON.parse(readFileSync('.cache/graph/evaluation/pages-coverage.json','utf8'));
  const {result}=JSON.parse(readFileSync(join(dir,'report.json'),'utf8'));
  equal(result.build,dashboard.reuse);
  const db=new DatabaseSync(join(dir,'content.sqlite'),{readOnly:true});
  const optional=new DatabaseSync(join(dir,'maqayis/content.sqlite'),{readOnly:true});
  try{
    equal(db.prepare('SELECT build FROM metadata').get()?.build,result.base.hash);
    equal(optional.prepare('SELECT build FROM metadata').get()?.build,result.download.hash);
    const ids=new Set(db.prepare('SELECT id FROM relation').all().map(r=>String(r.id)));
    const rows:{scope:string;edges:string[];change:string}[]=dashboard.rows;
    const links=rows.filter(r=>r.scope==='Main links');
    const lost=links.filter(r=>r.change!=='correction'&&!r.edges.some(id=>ids.has(id)));
    equal(lost,[]);
    const pools=JSON.parse(readFileSync('shared/quiz/pools.json','utf8'));
    const list=db.prepare('SELECT id,record FROM rehearsal WHERE kind=? ORDER BY position');
    const profiles:AppPerson[]=JSON.parse(readFileSync('shared/data/tarajim/people.json','utf8'));
    const biographies=compareBiographies(db,profiles);
    const names=compareNames(db,profiles);
    for(const change of biographies.changes)ok(change.id==='siyar-v4-3-az-zubayr#a_cousin_hakim'||change.id==='siyar-v4-23-abu-jandal#a_aj_name',change.id);
    const people=new Map(profiles.map(p=>[p.slug,p]));
    const expected=new Map(virtueQuestions(undefined,()=>0.42).map(q=>{
      const [,slug,k]=q.key.split(':');
      return [people.get(slug)!.virtues[Number(k)].id,q];
    }));
    for(const [kind,facts] of Object.entries({kunya:kunyaFacts(profiles),laqab:laqabFacts(profiles)})){
      const answers=list.all(kind).map(row=>JSON.parse(String(row.record)));
      equal(answers.map(r=>r.id).sort(),pools[kind].map((i:number)=>facts[i].fact.id).sort());
      for(const row of answers){
        const fact=facts.find(r=>r.fact.id===row.id)!;
        equal(row.person,keyOf('PERSON',fact.person.slug));
        equal(row.name,fact.name);
      }
    }
    const chains=list.all('chain').map(row=>JSON.parse(String(row.record)));
    const records=[...new Set(chains.map(r=>r.id))];
    equal(chains.map(r=>[records.indexOf(r.id),r.at,r.wrong]),pools.hadithChain);
    const quran=Object.fromEntries(list.all('quran').map(r=>[String(r.id),JSON.parse(String(r.record))]));
    for(const key of ['meaning','prophetStory','whichSurah','compare'] as const)equal(quran[key],pools[key]);
    equal(Object.fromEntries(list.all('lexicon').map(r=>[String(r.id),JSON.parse(String(r.record))])),pools.lexicon);
    equal(list.all('nasabFill').map(r=>r.id),pools.nasabFill);
    const fathers=list.all('nasabFathers').map(r=>JSON.parse(String(r.record)));
    equal(fathers,pools.nasabFathers.filter((f:{name:string})=>f.name!=='جحدر'));
    const keys=Object.fromEntries(list.all('fatherKeys').map(r=>[String(r.id),JSON.parse(String(r.record))]));
    equal(Object.keys(keys).sort(),Object.keys(pools.fatherKeys).sort());
    const changedKeys=Object.keys(keys).filter(k=>keys[k]!==pools.fatherKeys[k]);
    equal(changedKeys.sort(),['abu-bakrah-al-thaqafi','thawban-al-nabawi']);
    const praise=list.all('praise');
    let changedChoices=0;
    for(const row of praise){
      const q:ReturnType<typeof virtueQuiz>[number]=JSON.parse(String(row.record));
      const [,unit,id]=JSON.parse(q.ref);
      const key=unit+'#'+id;
      const old=expected.get(key);
      ok(old,key);
      expected.delete(key);
      equal(q.promptArabic,old.promptArabic);
      equal(q.correctAnswer,old.correctAnswer);
      equal(q.sources,JSON.parse(JSON.stringify(old.sources)));
      equal(q.choices.length,old.choices.length);
      equal(new Set(q.choices.map(c=>c.labelArabic)).size,q.choices.length);
      equal(q.choices.filter(c=>c.value===q.correctAnswer).length,1);
      for(const choice of q.choices)equal(people.get(choice.value)!.sex,people.get(q.correctAnswer)!.sex);
      if(q.choices.some((c,i)=>c.value!==old.choices[i].value))changedChoices++;
    }
    equal([...expected.keys()],[]);
    equal(list.all('recite').map(r=>JSON.parse(String(r.record))),pools.recite);
    const asks=list.all('chapter');
    for(const book of ['muslim','bukhari']){
      const selected=asks.filter(r=>String(r.id).startsWith(book+'/')&&r.id!=='bukhari/67/18');
      equal(selected.map(r=>JSON.parse(String(r.record))),pools.sahihKitab[book]);
    }
    const added=asks.find(r=>r.id==='bukhari/67/18');
    if(added)equal(JSON.parse(String(db.prepare("SELECT record FROM kitab WHERE book='bukhari' AND n=67").get()?.record)).kitab.babs[18].from,5097);
    const stories=compareStorySearch(db,JSON.parse(readFileSync('shared/data/events/stories.json','utf8')));
    for(const row of stories)equal(row.changes,[]);
    return {directory:checkDirectory(db,profiles),anchors:quizReferences(db,pools),biographies,names,praise:praise.length,changedChoices,build:result.build,dashboardLinks:links.length,corrections:links.filter(r=>r.change==='correction').length,
      stories,dictionaries:compareDictionaries(db,optional),sahih:compareSahih(db),tafsir:compareTafsir(db),quran:compareQuran(db)};
  }finally{db.close();optional.close();}
}

if(process.argv[1]?.endsWith('/offlineComparison.ts'))console.log(JSON.stringify(compareOffline(process.argv[2])));
