import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AppPerson,PersonFact } from '../../../shared/tarajim';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { historyReader } from './historyReader';

const ties={
  parents:'CHILD_OF',children:'CHILD_OF',siblings:'SIBLING_OF',spouses:'MARRIED',
  cousins:'PATERNAL_COUSIN',companionOf:'COMPANION_OF',
} as const;

export function compareBiographies(db:DatabaseSync,people:AppPerson[]){
  return compareProfiles(historyReader(db),people);
}

type ProfileReader=Pick<ReturnType<typeof historyReader>,'source'> & {
  properties(id:string):{predicate:string;value:string|number|boolean;ref:string}[];
  links(id:string):{kind:string;other:string;direction:string;ref:string}[];
};

export function compareProfiles(reader:ProfileReader,people:AppPerson[]){
  const changes:{slug:string;field:string;id?:string}[]=[];
  let properties=0,relationships=0;
  const refs=new Set<string>();
  function compare(p:AppPerson){
    const id=keyOf('PERSON',p.slug);
    const facts=reader.properties(id);
    const links=reader.links(id);
    function check(field:string,fact:PersonFact,refsForField:string[]){
      if(!fact.id||!refsForField.some(ref=>{
        const source=reader.source(ref);
        if(!('evidence' in source))return false;
        const {unit,assertion}=source.evidence;
        if(unit.id+'#'+assertion.id!==fact.id)return false;
        refs.add(ref);
        return true;
      }))changes.push({slug:p.slug,field,id:fact.id});
    }
    function property(field:string,values:PersonFact[]){
      const candidates=facts.filter(f=>f.predicate===field).map(f=>f.ref);
      for(const value of values){
        properties++;
        check(field,value,candidates);
      }
    }
    if(p.sex&&!facts.some(f=>f.predicate==='sex'&&f.value===p.sex))changes.push({slug:p.slug,field:'sex'});
    if(p.fullName)property('name.full',[p.fullName]);
    property('name.full',p.otherNames??[]);
    property('name.laqab',p.titles);
    property('name.kunya',p.kunya);
    property('name.variant',p.nameVariants);
    property('name.laqab',p.laqab);
    property('appearance',p.appearance);
    property('virtue',p.virtues);
    property('islam.age',p.islamAge);
    for(const [field,values] of Object.entries(p.died))property('died.'+field,values);
    for(const field of Object.keys(ties) as (keyof typeof ties)[]){
      for(const tie of p[field]){
        relationships++;
        const target=keyOf('PERSON',tie.slug);
        const candidates=links.filter(l=>l.kind===ties[field]&&l.other===target&&
          (field!=='parents'||l.direction==='outgoing')&&(field!=='children'||l.direction==='incoming'));
        check(field,tie,candidates.map(c=>c.ref));
      }
    }
  }
  for(const person of people)compare(person);
  return {people:people.length,properties,relationships,sources:refs.size,changes};
}

if(process.argv[1]?.endsWith('/biographies.ts')){
  const root='.cache/graph/research/pages';
  const build=readFileSync(join(root,'current'),'utf8').trim();
  const db=new DatabaseSync(join(root,build,'sqlite/content.sqlite'),{readOnly:true});
  try{
    const people=JSON.parse(readFileSync('shared/data/tarajim/people.json','utf8'));
    console.log(JSON.stringify({build,...compareBiographies(db,people)},null,2));
  }finally{db.close();}
}
