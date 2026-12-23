import {deepStrictEqual} from 'node:assert';
import {readDirectory} from '../../mobile/src/lib/graphPeople';
import type {AppPerson,PersonFact} from '../../shared/tarajim';
import type {DatabaseSync} from 'node:sqlite';
import {keyOf} from '../../src/lib/knowledge/evidence';

export async function phoneBiographies(db:DatabaseSync,people:AppPerson[]){
  db.exec(`BEGIN;
    ALTER TABLE entity ADD COLUMN biography TEXT;
    ALTER TABLE entity ADD COLUMN heading TEXT REFERENCES evidence(id);
    ALTER TABLE citation ADD COLUMN display TEXT;
    ALTER TABLE citation ADD COLUMN reverse_display TEXT;`);
  const header=db.prepare("UPDATE entity SET biography=?,heading=? WHERE id=? AND kind='PERSON'");
  const property=db.prepare(`UPDATE citation SET display=? WHERE ref=? AND property IN (
    SELECT id FROM fact WHERE subject=? AND predicate=?) AND display IS NULL`);
  const forward=db.prepare(`UPDATE citation SET display=? WHERE ref=? AND edge IN (
    SELECT id FROM relation WHERE source=?) AND display IS NULL`);
  const reverse=db.prepare(`UPDATE citation SET reverse_display=? WHERE ref=? AND edge IN (
    SELECT id FROM relation WHERE target=?) AND reverse_display IS NULL`);
  function refOf(fact:PersonFact){
    if(!fact.id)throw Error('missing biography source');
    return keyOf('assertion',...fact.id.split('#'));
  }
  people.forEach((p,position)=>{
    const id=keyOf('PERSON',p.slug);
    const {entry,name,vowelled,nasab,fullName}=p;
    let accounts=0;
    function show(items:PersonFact[],predicate?:string){
      items.forEach((item,position)=>{
        const ref=refOf(item);
        accounts++;
        const reading:Partial<AppPerson['parents'][number]>={...item};
        delete reading.id;
        delete reading.slug;
        delete reading.inApp;
        const display=JSON.stringify({position,reading});
        const writes=predicate?property.run(display,ref,id,predicate).changes:
          forward.run(display,ref,id).changes||reverse.run(display,ref,id).changes;
        if(writes!==1)throw Error('unresolved display '+id+' '+ref+' '+predicate+' '+writes);
      });
    }
    show(p.otherNames??[],'name.full');
    show(p.nameVariants,'name.variant');
    show(p.kunya,'name.kunya');
    show(p.laqab,'name.laqab');
    show(p.titles,'name.laqab');
    show(p.appearance,'appearance');
    show(p.virtues,'virtue');
    show(p.islamAge,'islam.age');
    for(const [field,items] of Object.entries(p.died))show(items,'died.'+field);
    for(const links of [p.parents,p.children,p.siblings,p.spouses,p.cousins,p.companionOf,p.battles,p.absentFrom,p.ayat])show(links);
    if(!fullName||header.run(JSON.stringify({position,entry,name,vowelled,nasab,fullName,count:people.length,accounts}),refOf(fullName),id).changes!==1)throw Error('missing heading '+id);
  });
  db.exec('COMMIT');
  deepStrictEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  const reopened=await readDirectory({async getAllAsync<T>(sql:string){return db.prepare(sql).all() as T[];}});
  deepStrictEqual(JSON.parse(JSON.stringify(reopened)),JSON.parse(JSON.stringify(people)));
}
