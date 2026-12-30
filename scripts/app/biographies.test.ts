import { nodeGraphDb } from '../graph/nodeGraphDb';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {it,expect} from 'vitest';
import {readDirectory} from '../../mobile/src/lib/graph/people';
import {loadModel} from '../../src/lib/model/load';
import {unitLookup} from '../../src/lib/model/review';
import {keyOf,resolveEvidence} from '../../src/lib/knowledge/evidence';
import {sqliteWriter} from '../graph/writers/sqlite';
import {sourceEntries} from '../../shared/quiz/sources';
import {biographyJudgments,presentBiographies,writeBiographies} from './biographies';
import {ayahGroups,ayahGroupSources,ayatByQuote,factSources,type AppPerson} from '../../shared/tarajim';

it('reads both sides of parenthood and the incoming revelation, rejecting detached displays',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'phone-people-'));
  try{
    await sqliteWriter.write(dir,{schema:1,projection:'people',target:'preview'},'fixture',[]);
    const db=new DatabaseSync(join(dir,'content.sqlite'));
    try{
      const id=(slug:string)=>keyOf('PERSON',slug);
      const proof=(slug:string)=>keyOf('assertion',slug,'name');
      const tie=keyOf('assertion','child','parent');
      const people=['parent','child'].map((slug):AppPerson=>({
        slug,name:slug,sex:'MALE',entry:{unit:slug,volume:1,from:'1',to:'1'},
        fullName:{text:slug,by:[],refs:[{volume:1,page:'1'}],id:slug+'#name'},
        nasab:[],nameVariants:[],kunya:[],laqab:[],titles:[],appearance:[],virtues:[],islamAge:[],
        died:{year:[],month:[],age:[],place:[]},parents:[],children:[],siblings:[],spouses:[],
        cousins:[],companionOf:[],battles:[],absentFrom:[],ayat:[],
      }));
      const link=(other:AppPerson)=>({id:'child#parent',slug:other.slug,name:other.name,inApp:true,text:'ابنه',by:[],refs:[{volume:1,page:'1'}]});
      people[0].children.push(link(people[1]));
      people[1].parents.push(link(people[0]));
      for(const {slug} of people){
        db.prepare("INSERT INTO entity VALUES (?,'PERSON')").run(id(slug));
        db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(proof(slug));
        db.prepare("INSERT INTO fact(id,subject,ordinal,predicate,role,value) VALUES (?,?,1,'NAME','full',?)").run(slug+'-name',id(slug),JSON.stringify(slug));
        db.prepare("INSERT INTO citation VALUES (NULL,NULL,?,1,?)").run(slug+'-name',proof(slug));
        db.prepare("INSERT INTO fact(id,subject,ordinal,predicate,value) VALUES (?,?,0,'SEX',?)").run(slug,id(slug),JSON.stringify('MALE'));
      }
      db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(tie);
      db.prepare("INSERT INTO relation VALUES ('edge','CHILD_OF',?,?)").run(id('child'),id('parent'));
      db.prepare("INSERT INTO citation VALUES (NULL,'edge',NULL,0,?)").run(tie);
      db.exec('PRAGMA foreign_keys=ON');
      const pages={page:()=>undefined,last:()=>0,skipped:()=>[]};
      const child=people[1];
      const ayah=keyOf('AYAH','33:23');
      db.prepare("INSERT INTO entity VALUES (?,'AYAH')").run(ayah);
      const revelation=keyOf('assertion','child','revelation');
      db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(revelation);
      db.prepare("INSERT INTO relation VALUES ('verse','REVEALED_ABOUT',?,?)").run(ayah,id('child'));
      db.prepare("INSERT INTO citation VALUES (NULL,'verse',NULL,0,?)").run(revelation);
      child.ayat.push({id:'child#revelation',kind:'REVEALED_ABOUT',value:'33:23',text:'نزلت فيه',by:[],refs:[{volume:1,page:'1'}]});
      const range=keyOf('assertion','child','range');
      db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(range);
      for(const key of ['6:52','6:53']){
        const from=keyOf('AYAH',key);
        db.prepare("INSERT INTO entity VALUES (?,'AYAH')").run(from);
        db.prepare("INSERT INTO relation VALUES (?,'REVEALED_ABOUT',?,?)").run(key,from,id('child'));
        db.prepare("INSERT INTO citation VALUES (NULL,?,NULL,0,?)").run(key,range);
        child.ayat.push({id:'child#range',kind:'REVEALED_ABOUT',value:key,text:'نزلتا فيه',by:[],refs:[{volume:1,page:'2'}]});
      }
      people[0].fullName={...child.fullName!,text:'parent'};
      people[0].otherNames=[{...people[0].fullName,id:'parent#name'}];
      db.prepare("INSERT INTO entity VALUES (?,'PERSON')").run(id('unprofiled'));
      const reverse=keyOf('assertion','unprofiled','parent');
      db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(reverse);
      db.prepare("INSERT INTO relation VALUES ('reverse','CHILD_OF',?,?)").run(id('unprofiled'),id('parent'));
      db.prepare("INSERT INTO citation VALUES (NULL,'reverse',NULL,0,?)").run(reverse);
      people[0].children.push({...link(child),slug:'unprofiled',name:'unprofiled',inApp:false,id:'unprofiled#parent'});
      for (const [ordinal,role] of (['year','month'] as const).entries()){
        const ref=keyOf('assertion','child',role);
        const value=role==='year'?10:4;
        db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(ref);
        db.prepare("INSERT INTO fact(id,subject,ordinal,predicate,role,value) VALUES (?,?,?,'DEATH_DATE',?,?)")
          .run(role,id('child'),ordinal+2,role,JSON.stringify(value));
        db.prepare("INSERT INTO citation VALUES (NULL,NULL,?,0,?)").run(role,ref);
        child.died[role].push({id:'child#'+role,value,text:String(value),by:[],refs:[{volume:1,page:'1'}]});
      }
      db.exec('SAVEPOINT wrong');
      db.exec("UPDATE fact SET role='month' WHERE id='year'");
      expect(()=>writeBiographies(db,people,pages)).toThrow(/unresolved display/);
      db.exec('ROLLBACK TO wrong');
      child.parents[0].id='parent#name';
      expect(()=>writeBiographies(db,people,pages)).toThrow(/unresolved display/);
      db.exec('ROLLBACK TO wrong; RELEASE wrong');
      child.parents[0].id='child#parent';
      writeBiographies(db,people,pages);
      const read=()=>readDirectory(nodeGraphDb(db));
      const result=await read();
      expect(result).toEqual(people);
      expect(ayatByQuote(result[1].ayat)[0]).toMatchObject({keys:['6:52','6:53'],facts:[child.ayat[1]]});
      db.exec("UPDATE relation SET source=target,target=source WHERE id='verse'");
      await expect(read()).rejects.toThrow(/Incomplete biography/);
      db.exec("UPDATE relation SET source=target,target=source WHERE id='verse'");
      expect(()=>db.exec("INSERT INTO app_citation SELECT * FROM app_citation")).toThrow(/UNIQUE/);
      expect(()=>db.exec("DELETE FROM citation WHERE edge='edge'")).toThrow(/FOREIGN KEY/);
      db.exec("DELETE FROM app_citation WHERE edge='edge'");
      await expect(read()).rejects.toThrow(/Incomplete biography/);
    }finally{db.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});

it('keeps the author’s verdict and page separate from the speaker and the words of a biographical account',()=>{
  const record=resolveEvidence({unit:'siyar-v4-76-bilal',assertion:'a_bl_li_dar',predicate:'LIVED_AT'},unitLookup(loadModel('.')));
  const {volume,page,raw}=record.statements[0].quotes[0];
  const judgments=biographyJudgments(record);
  const fact={text:raw,by:['أبو الدرداء'],refs:[{volume,page,judgments}]};
  const sources=factSources([fact],true);
  expect(sources).toMatchObject([
    {by:'قال أبو الدرداء:',quote:raw},
    {by:'موضع الحكم — أَبِي الدَّرْدَاءِ',quote:raw,isnad:expect.any(String)},
    {by:'حكم الذهبي على الرواية',quote:'إِسْنَادُهُ لَيِّنٌ، وَهُوَ مُنْكَرٌ',at:'١/٣٥٨'},
  ]);
  expect(factSources([fact])).toContainEqual(sources[2]);
});

it('shows identical wording once with each judgment limited to the verses its assertion covers',()=>{
  const range={kind:'REVEALED_ABOUT' as const,id:'unit#range',text:'نزلت فيه',by:['سعد'],refs:[{volume:1,page:'1'}]};
  const judgment={book:'سير أعلام النبلاء',by:'حكم الذهبي',quote:'ضعيف'};
  const single={...range,id:'unit#single',value:'6:53',by:['بلال'],refs:[{volume:4,page:'2',judgments:[judgment]}]};
  const [item]=ayahGroups([{...range,value:'6:52'},{...range,value:'6:53'},single]);
  expect(item.quotes.flatMap(q=>q.facts)).toEqual([{...range,value:'6:52'}]);
  const sources=ayahGroupSources(item,keys=>keys.join('، '));
  expect(sources).toMatchObject([
    {by:'6:52، 6:53، قال سعد:',quote:range.text,at:'١/١'},
    {by:'6:53، قال بلال:',quote:single.text,at:'١/٢'},
    {by:'6:53، حكم الذهبي',quote:'ضعيف'},
  ]);
});

it('keeps every verse of a single revelation claim in the biography',async()=>{
  const unit='siyar-v4-76-bilal';
  const lookup=unitLookup(loadModel('.'));
  const name=resolveEvidence({unit,assertion:'a_bl_name',predicate:'NAME'},lookup);
  const claim=resolveEvidence({unit,assertion:'a_bl_an52',predicate:'REVEALED_ABOUT'},lookup);
  claim.subject.identification!.ayat='6:52-53';
  const id=name.subject.key;
  const selection={virtues:{rows:[]},history:{reader:{directory:[{id,unit,accounts:[{ref:name.id}]}]}}};
  const [person]=await presentBiographies({
    schema:1,projection:'people',target:'preview',
    relations:['6:53','6:52'].map(key=>({id:key,kind:'REVEALED_ABOUT',source:keyOf('AYAH',key),target:id,evidence:[claim.id],qualifiers:[]})),
    evidence:[name,claim].map(evidence=>({evidence,hash:'test'})),
    entities:[{id,kind:'PERSON',attestations:[name.id],facts:[
      {id:'name',predicate:'NAME',role:'full',value:name.statements[0].quotes[0].raw,evidence:[name.id]},
    ]}],
  },selection);
  expect(ayatByQuote(person.ayat)).toMatchObject([{keys:['6:52','6:53'],facts:[{id:unit+'#a_bl_an52'}]}]);
});

it('shows which of two printed accounts a judgment covers in the biography source sheet',async()=>{
  const unit='siyar-v4-76-bilal';
  const lookup=unitLookup(loadModel('.'));
  const name=resolveEvidence({unit,assertion:'a_bl_name',predicate:'NAME'},lookup);
  const kunya=resolveEvidence({unit,assertion:'a_bl_k1',predicate:'KUNYA'},lookup);
  const id=name.subject.key;
  const selection={virtues:{rows:[]},history:{reader:{directory:[{id,unit,accounts:[{ref:name.id}]}]}}};
  const author=name.statements[0];
  const verdict={...author,statement:{...author.statement,id:'test-verdict',role:'AUTHOR_SYNTHESIS' as const},
    quotes:[{...author.quotes[0],raw:'حكم للاختبار'}]};
  const [first,second]=kunya.statements;
  second.quotes=first.quotes;
  const chains=new Set<string>();
  for(const target of [first,second]){
    const matched=[target.statement.id];
    kunya.reportJudgments=[{report:target.report.id,judgment:verdict.statement.id,effect:'AFFIRM',
      target:{kind:'statements',ids:matched},matched,affected:[target],verdict,reach:'unresolved'}];
    const [person]=await presentBiographies({
      schema:1,projection:'people',target:'preview',relations:[],
      evidence:[name,kunya].map(evidence=>({evidence,hash:'test'})),
      entities:[{id,kind:'PERSON',attestations:[name.id],facts:[
        {id:'name',predicate:'NAME',role:'full',value:name.statements[0].quotes[0].raw,evidence:[name.id]},
        {id:'kunya',predicate:'KUNYA',value:kunya.statements[0].quotes[0].raw,evidence:[kunya.id]},
      ]}],
    },selection);
    const quotes=sourceEntries(factSources(person.kunya,true)).flatMap(group=>group.quotes);
    const {origin}=target.report;
    if(!('mention' in origin))throw Error('Expected a named speaker');
    const holder=kunya.mentions.find(m=>m.id===origin.mention)!.exact;
    const at=quotes.findIndex(q=>q.text==='موضع الحكم — '+holder);
    expect(at).toBeGreaterThanOrEqual(0);
    chains.add(quotes[at+1].text);
    expect(quotes.slice(at+2,at+5)).toMatchObject([
      {text:target.quotes[0].raw},{text:'حكم الذهبي على هذا الجزء من الرواية'},{text:'حكم للاختبار'},
    ]);
  }
  expect(chains.size).toBe(2);
});

it('does not assign an ambiguous closing comparison to the preceding speaker',()=>{
  const record=resolveEvidence({unit:'siyar-v6-36-jabir-samurah',assertion:'a_js59',predicate:'DEATH_DATE'},unitLookup(loadModel('.')));
  expect(biographyJudgments(record)).toMatchObject([{by:'وجه الخلاف، في سياق الرواية',quote:'وَالأَوَّلُ أَصَحُّ.'}]);
});

it('keeps rival ages and their speakers off the supporting page of a disputed age',()=>{
  const record=resolveEvidence({unit:'siyar-v5-18-fatimah',assertion:'a_ft_age28',predicate:'DEATH_AGE'},unitLookup(loadModel('.')));
  expect(record.statements.map(s=>s.report.origin)).toEqual([{mention:'m_ft_baqir_by'}]);
  expect(record.statements.flatMap(s=>s.quotes.map(q=>q.page))).toEqual(['128']);
  expect(biographyJudgments(record)).toMatchObject([
    {at:'٢/١٢١',by:'وجه الخلاف، الذهبي',quote:'وَعَاشَتْ أَرْبَعاً أَوْ خَمْساً وَعِشْرِيْنَ سَنَةً'},
  ]);
});

it('includes each supporting page once and omits a withheld account from a death date',async()=>{
  const unit='siyar-v4-76-bilal';
  const lookup=unitLookup(loadModel('.'));
  const name=resolveEvidence({unit,assertion:'a_bl_name',predicate:'NAME'},lookup);
  const death=resolveEvidence({unit,assertion:'a_bl_d20',predicate:'DEATH_DATE'},lookup);
  const id=name.subject.key;
  const selection={virtues:{rows:[]},history:{reader:{directory:[{id,unit,accounts:[{ref:name.id}]}]}}};
  async function pages(){
    const [person]=await presentBiographies({
      schema:1,projection:'people',target:'preview',relations:[],
      evidence:[name,death].map(evidence=>({evidence,hash:'test'})),
      entities:[{id,kind:'PERSON',attestations:[name.id],facts:[
        {id:'name',predicate:'NAME',role:'full',value:name.statements[0].quotes[0].raw,evidence:[name.id]},
        {id:'death',predicate:'DEATH_DATE',role:'year',value:20,evidence:[death.id]},
      ]}],
    },selection);
    return person.died.year[0].refs.map(ref=>ref.page);
  }
  expect(await pages()).toEqual(['359','347']);
  death.withheldStatements=death.statements.splice(0,1);
  expect(await pages()).toEqual(['359']);
});

it('keeps the selected Sahih wording and the original biography citation together',async()=>{
  const unit='siyar-v4-76-bilal';
  const lookup=unitLookup(loadModel('.'));
  const name=resolveEvidence({unit,assertion:'a_bl_name',predicate:'NAME'},lookup);
  const virtue=resolveEvidence({unit,assertion:'a_bl_v_muadhdhin',predicate:'VIRTUE'},lookup);
  const id=name.subject.key;
  const quote={book:'bukhari' as const,n:1,isnad:'سند الاختبار',words:'لفظ الاختبار',volume:1,pages:[1],shamela:1};
  const selected={person:id,ref:virtue.id,sahih:[{quote}],by:['راوي الاختبار'],isnad:'إسناد الاختبار'};
  const selection:Parameters<typeof presentBiographies>[1]={history:{reader:{directory:[{id,unit,accounts:[{ref:name.id}]}]}},virtues:{rows:[selected]}};
  const graph:Parameters<typeof presentBiographies>[0]={
    schema:1,projection:'people',target:'preview',relations:[],
    evidence:[name,virtue].map(evidence=>({evidence,hash:'test'})),
    entities:[{id,kind:'PERSON',attestations:[name.id],facts:[
      {id:'name',predicate:'NAME',role:'full',value:name.statements[0].quotes[0].raw,evidence:[name.id]},
      {id:'virtue',predicate:'VIRTUE',value:virtue.statements[0].quotes[0].raw,evidence:[virtue.id]},
    ]}],
  };
  const [person]=await presentBiographies(graph,selection);
  expect(person.virtues[0]).toMatchObject({sahih:[quote],by:selected.by,isnad:selected.isnad});
  expect(person.virtues[0].refs).toContainEqual(expect.objectContaining({page:virtue.statements[0].quotes[0].page}));
  selection.virtues.rows=[];
  await expect(presentBiographies(graph,selection)).rejects.toThrow('Missing selected virtue');
});
