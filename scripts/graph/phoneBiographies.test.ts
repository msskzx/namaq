import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {it,expect} from 'vitest';
import {readDirectory} from '../../mobile/src/lib/graphPeople';
import {keyOf} from '../../src/lib/knowledge/evidence';
import {sqliteWriter} from './writers/sqlite';
import {phoneBiographies} from './phoneBiographies';
import type {AppPerson} from '../../shared/tarajim';

it('reads one cited parent edge both ways and rejects an incomplete directory when the edge disappears',async()=>{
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
        db.prepare("INSERT INTO fact VALUES (?,?,NULL,0,'sex',?)").run(slug,id(slug),JSON.stringify('MALE'));
      }
      db.prepare("INSERT INTO evidence VALUES (?,'{}')").run(tie);
      db.prepare("INSERT INTO relation VALUES ('edge','CHILD_OF',?,?)").run(id('child'),id('parent'));
      db.prepare("INSERT INTO citation VALUES (NULL,'edge',NULL,0,?)").run(tie);
      await phoneBiographies(db,people);
      const read=()=>readDirectory({async getAllAsync<T>(sql:string){return db.prepare(sql).all() as T[];}});
      expect(await read()).toEqual(people);
      db.exec("DELETE FROM citation WHERE edge='edge'");
      await expect(read()).rejects.toThrow(/Incomplete biography/);
    }finally{db.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});
