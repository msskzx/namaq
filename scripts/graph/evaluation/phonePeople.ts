import {deepStrictEqual as equal,ok} from 'node:assert';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {isDeepStrictEqual} from 'node:util';
import {readDirectory} from '../../../mobile/src/lib/graphPeople';
import {inAppOrder,type AppPerson} from '../../../shared/tarajim';
import {lineOf,namesHay} from '../../../shared/tarajimLine';
import type {TarjamaBook} from '../../../shared/tarjamaText';

async function compare(){
  const db=new DatabaseSync('.cache/graph/phone/namaq.db',{readOnly:true});
  try{
    const before=inAppOrder(JSON.parse(readFileSync('shared/data/tarajim/people.json','utf8')) as AppPerson[]);
    const book:TarjamaBook=JSON.parse(readFileSync('shared/data/tarajim/tarjama.json','utf8'));
    const after=inAppOrder(await readDirectory({async getAllAsync<T>(sql:string){return db.prepare(sql).all() as T[];}}));
    equal(after.map(p=>p.slug),before.map(p=>p.slug));
    const entries=Object.fromEntries(db.prepare('SELECT id,siyar FROM entity WHERE siyar IS NOT NULL').all().map(row=>
      [JSON.parse(String(row.id))[1],JSON.parse(String(row.siyar))]));
    equal(entries,book.entries);
    const fields=['parents','children','siblings','spouses','companionOf','cousins','absentFrom','battles'] as const;
    const changes=[];
    const order=[];
    let links=0;
    for(const [i,person] of after.entries()){
      const prior=before[i];
      equal(namesHay(person),namesHay(prior),person.slug);
      equal(lineOf(person,after),lineOf(prior,before),person.slug);
      const core=(p:AppPerson)=>Object.fromEntries(Object.entries(p).filter(([key])=>!fields.some(field=>field===key)));
      equal(core(person),core(prior),person.slug);
      for(const field of fields){
        const ids=(p:AppPerson)=>p[field].map(x=>x.slug);
        if(!isDeepStrictEqual(ids(person),ids(prior)))order.push([person.slug,field]);
        equal(ids(person).sort(),ids(prior).sort(),person.slug+' '+field);
        for(const link of person[field]){
          links++;
          const previous=prior[field].find(x=>x.slug===link.slug);
          ok(previous);
          if(isDeepStrictEqual(link,previous))continue;
          equal([field,previous.legacy],['cousins',true],person.slug);
          ok(link.id&&!link.legacy);
          changes.push({person:person.slug,field,other:link.slug,was:previous.id,now:link.id});
        }
      }
    }
    return {profiles:after.length,links,entries:Object.keys(entries).length,pages:Object.values(book.entries).flatMap(e=>e.pages).length,order,changes};
  }finally{db.close();}
}

if(process.argv[1]?.endsWith('/phonePeople.ts'))void compare().then(result=>console.log(JSON.stringify(result)));
