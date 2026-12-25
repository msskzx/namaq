import { nodeGraphDb } from '../graph/nodeGraphDb';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {it,expect} from 'vitest';
import {readDirectory} from '../../mobile/src/lib/graph/people';
import {keyOf} from '../../src/lib/knowledge/evidence';
import {sqliteWriter} from '../graph/writers/sqlite';
import {writeBiographies} from './biographies';
import type {AppPerson} from '../../shared/tarajim';

it('reads one cited parent edge both ways and rejects an incomplete directory when its display disappears',async()=>{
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
        cousins: [], pacts: [], milkSiblings: [], companionOf: [],battles:[],absentFrom:[],ayat:[],
      }));
      const link=(other:AppPerson)=>({id:'child#parent',slug:other.slug,name:other.name,inApp:true,text:'ابنه',by:[],refs:[{volume:1,page:'1'}]});
      people[0].children.push(link(people[1]));
      people[1].parents.push(link(people[0]));
      for(const {slug} of people){
        db.prepare("INSERT INTO entity VALUES (?,'PERSON')").run(id(slug));
        db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(proof(slug));
        db.prepare("INSERT INTO fact VALUES (?,?,NULL,1,'name.full',?)").run(slug+'-name',id(slug),JSON.stringify(slug));
        db.prepare("INSERT INTO citation VALUES (NULL,NULL,?,1,?)").run(slug+'-name',proof(slug));
        db.prepare("INSERT INTO fact VALUES (?,?,NULL,0,'sex',?)").run(slug,id(slug),JSON.stringify('MALE'));
      }
      db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(tie);
      db.prepare("INSERT INTO relation VALUES ('edge','CHILD_OF',?,?)").run(id('child'),id('parent'));
      db.prepare("INSERT INTO citation VALUES (NULL,'edge',NULL,0,?)").run(tie);
      db.exec('PRAGMA foreign_keys=ON');
      const pages={page:()=>undefined,last:()=>0,skipped:()=>[]};
      const child=people[1];
      people[0].fullName={...child.fullName!,text:'parent'};
      people[0].otherNames=[{...people[0].fullName,id:'parent#name'}];
      db.prepare("INSERT INTO entity VALUES (?,'PERSON')").run(id('unprofiled'));
      const reverse=keyOf('assertion','unprofiled','parent');
      db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(reverse);
      db.prepare("INSERT INTO relation VALUES ('reverse','CHILD_OF',?,?)").run(id('unprofiled'),id('parent'));
      db.prepare("INSERT INTO citation VALUES (NULL,'reverse',NULL,0,?)").run(reverse);
      people[0].children.push({...link(child),slug:'unprofiled',name:'unprofiled',inApp:false,id:'unprofiled#parent'});
      db.exec('SAVEPOINT wrong');
      child.parents[0].id='parent#name';
      expect(()=>writeBiographies(db,people,pages)).toThrow(/unresolved display/);
      db.exec('ROLLBACK TO wrong; RELEASE wrong');
      child.parents[0].id='child#parent';
      writeBiographies(db,people,pages);
      const read=()=>readDirectory(nodeGraphDb(db));
      expect(await read()).toEqual(people);
      expect(()=>db.exec("INSERT INTO app_citation SELECT * FROM app_citation")).toThrow(/UNIQUE/);
      expect(()=>db.exec("DELETE FROM citation WHERE edge='edge'")).toThrow(/FOREIGN KEY/);
      db.exec("DELETE FROM app_citation WHERE edge='edge'");
      await expect(read()).rejects.toThrow(/Incomplete biography/);
    }finally{db.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});
