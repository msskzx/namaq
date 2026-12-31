import { relationKey } from '../graph/assembly/relations';
import {isnadOf} from '../../shared/siyarCites';
import {isFullName} from '../../shared/biographyEvidence';
import {loadCatalog} from '../../src/lib/catalog/loadCatalog';
import {loadModel} from '../../src/lib/model/load';
import {joinName} from '../../src/lib/model/name';
import {presentPeople,type BiographyEntry} from '../../src/lib/model/appPeople';
import type {PersonTie} from '../../src/lib/model/buildDatabase';
import type { Graph } from '../graph/assembly/records';
import {tarjamaOf, type Pages} from '../../src/lib/model/tarjama';
import {OTHER_WORKS,pageSources,type AppPerson,type PersonFact,type SahihQuote} from '../../shared/tarajim';
import {citationStatements,judgmentScope} from '../../shared/citationStatements';
import type {DatabaseSync} from 'node:sqlite';
import {keyOf} from '../../src/lib/knowledge/evidence';

const slug=(id:string):string=>JSON.parse(id)[1];

export function biographyJudgments(record:Graph['evidence'][number]['evidence']){
  function quotes(statement:typeof record.statements[number]){
    return statement.quotes.flatMap(({volume,page,work,raw})=>{
      if(work.slug!=='siyar-alam-al-nubala'&&!Object.hasOwn(OTHER_WORKS,work.slug))throw Error('Unknown judgment source '+work.slug);
      const named=work.slug==='siyar-alam-al-nubala'?{}:{work:work.slug};
      return pageSources([{volume,page,...named}],{text:raw});
    });
  }
  return citationStatements(record).flatMap(({statement,scope,support})=>{
    if(!scope)return [];
    if(scope==='counter'){
      const {origin}=statement.report;
      const holder='mention' in origin?record.mentions.find(m=>m.id===origin.mention)?.exact:undefined;
      const sameReport=record.statements.some(s=>s.report.id===statement.report.id);
      const label=sameReport?'في سياق الرواية':holder;
      return quotes(statement).map(source=>({...source,by:[judgmentScope.counter,label??('workAuthor' in origin?source.author:undefined)].filter(Boolean).join('، ')}));
    }
    const targets=(support??[]).flatMap(target=>{
      const {origin}=target.report;
      const holder='mention' in origin?record.mentions.find(m=>m.id===origin.mention)?.exact:undefined;
      const isnad=isnadOf(target,record.citations);
      return quotes(target).map(source=>({
        ...source,by:['موضع الحكم',holder??('workAuthor' in origin?source.author:undefined)].filter(Boolean).join(' — '),
        ...(isnad&&{isnad}),
      }));
    });
    const verdict=quotes(statement).map(source=>({
      ...source,...'workAuthor' in statement.report.origin&&{by:judgmentScope[scope].replace('المؤلف',source.author!)},
    }));
    return [...targets,...verdict];
  });
}

type BiographySelection={
  history:{reader:{directory:readonly {id:string;unit:string;accounts:readonly {ref:string}[]}[]}};
  virtues:{rows:readonly {person:string;ref:string;by:string[];isnad?:string;sahih:readonly {quote:SahihQuote}[]}[]};
};

export async function presentBiographies(graph:Graph,selection:BiographySelection){
  const folders=loadModel('.');
  const directory=new Map(selection.history.reader.directory.map(row=>[row.id,row]));
  const virtues=new Map(selection.virtues.rows.map(row=>[row.ref,row]));
  function selectedVirtue(ref:string,subject:string){
    const row=virtues.get(ref);
    if(!row||row.person!==subject)throw Error('Missing selected virtue '+ref);
    const sahih=row.sahih.map(match=>match.quote);
    return {by:row.by,isnad:row.isnad,...sahih.length&&{sahih}};
  }
  const claims=new Map(graph.evidence.map(row=>[row.evidence.id,row.evidence]));
  const entries=new Map<string,{subject:string;rows:BiographyEntry[]}>();
  const ties:PersonTie[]=[];
  function add(ref:string,subject:string,target?:string){
    const record=claims.get(ref);
    if(!record)return;
    const {unit,assertion,citations}=record;
    const {value,predicate,role}=assertion;
    const revealed=predicate==='REVEALED_ABOUT';
    const owner=revealed?record.object:record.subject;
    if(!revealed&&target&&record.object&&record.subject.key===target&&record.object.key===subject&&
      relationKey({kind:predicate,source:subject,target})===relationKey({kind:predicate,source:target,target:subject})){
      [subject,target]=[target,subject];
    }
    if(owner?.key!==subject)throw Error('wrong owner '+ref);
    if(isFullName(assertion)&&!directory.get(subject)?.accounts.some(a=>a.ref===ref))return;
    const spanIds=revealed?record.subject.basis.map(b=>b.selector.id):'spans' in value?value.spans:[];
    const parts=spanIds.map(id=>{
      const quote=citations.find(q=>q.id===keyOf('span',unit.id,id));
      if(!quote)throw Error('missing span '+ref+' '+id);
      return quote.rendered;
    });
    const judgments=record.counterEvidence||record.reportJudgments?biographyJudgments(record):[];
    const entry:BiographyEntry={unit:unit.id,assertionId:assertion.id,predicate,role,
      ...predicate==='VIRTUE'&&{virtue:selectedVirtue(ref,subject)},
      ...judgments.length&&{judgments},
      text:isFullName(assertion)?joinName(parts):parts.join(' '),spanIds,statementIds:record.statements.map(s=>s.statement.id),
      status:assertion.status,
      ...'parsed' in value&&{parsed:value.parsed},...'classified' in value&&{classified:value.classified},
      ...target&&(revealed?{classified:slug(target)}:{object:slug(target),objectMention:record.object?.mention.exact}),
      ...'word' in value&&{word:value.word}};
    const prior=entries.get(ref);
    if(prior&&revealed)prior.rows.push(entry);
    else entries.set(ref,{subject:slug(subject),rows:[entry]});
    if(target&&(predicate==='CHILD_OF'||predicate==='MARRIED'||predicate==='PATERNAL_COUSIN'||predicate==='SIBLING_OF')){
      ties.push({unit:unit.id,assertion:assertion.id,predicate,subject:slug(subject),object:slug(target)});
    }
  }
  for(const e of graph.entities)if(e.kind==='PERSON')for(const fact of e.facts)for(const ref of fact.evidence){
    const source=claims.get(ref)?.assertion;
    if(source?.predicate===fact.predicate&&source.role===fact.role)add(ref,e.id);
  }
  const shown=new Set(['CHILD_OF','SIBLING_OF','MARRIED','COMPANION_OF','PATERNAL_COUSIN','PARTICIPATED_IN','ABSENT_FROM','ABOUT_AYAH']);
  for(const edge of graph.relations){
    if(edge.kind==='REVEALED_ABOUT'&&JSON.parse(edge.target)[0]==='PERSON'){
      for(const ref of edge.evidence)add(ref,edge.target,edge.source);
    }else if(shown.has(edge.kind)){
      for(const ref of edge.evidence)add(ref,edge.source,edge.target);
    }
  }
  const order=new Map(folders.flatMap(f=>f.units.flatMap(u=>u.assertions.map(a=>u.unit.id+'#'+a.id))).map((id,i)=>[id,i]));
  ties.sort((a,b)=>order.get(a.unit+'#'+a.assertion)!-order.get(b.unit+'#'+b.assertion)!);
  const profiles=new Map<string,BiographyEntry[]>();
  for(const folder of folders)for(const file of folder.units)for(const assertion of file.assertions){
    const row=entries.get(keyOf('assertion',file.unit.id,assertion.id));
    if(row)profiles.set(row.subject,[...profiles.get(row.subject)??[],...row.rows]);
  }
  for(const [id,{accounts}] of directory){
    const rows=profiles.get(slug(id))!;
    const names=accounts.map(a=>entries.get(a.ref)!.rows[0]);
    profiles.set(slug(id),[...names,...rows.filter(e=>!isFullName(e))]);
  }
  const people=presentPeople(profiles,ties,folders,await loadCatalog());
  if(people.length!==directory.size||people.some(p=>directory.get(keyOf('PERSON',p.slug))?.unit!==p.entry.unit))throw Error('biography selection mismatch');
  return people;
}

export function writeBiographies(db:DatabaseSync,people:AppPerson[],pages:Pages){
  db.exec(`CREATE TABLE app_biography(
    person TEXT PRIMARY KEY REFERENCES entity(id),
    biography TEXT NOT NULL CHECK(json_valid(biography)),
    heading TEXT NOT NULL REFERENCES evidence(id),
    siyar TEXT CHECK(siyar IS NULL OR json_valid(siyar))) STRICT;
  CREATE TABLE app_citation(
    property TEXT, edge TEXT, ordinal INTEGER NOT NULL,
    display TEXT CHECK(display IS NULL OR json_valid(display)),
    reverse_display TEXT CHECK(reverse_display IS NULL OR json_valid(reverse_display)),
    CHECK((property IS NULL) <> (edge IS NULL)),
    CHECK(display IS NOT NULL OR reverse_display IS NOT NULL),
    CHECK(edge IS NOT NULL OR reverse_display IS NULL),
    UNIQUE(property,ordinal), UNIQUE(edge,ordinal),
    FOREIGN KEY(property,ordinal) REFERENCES citation(property,ordinal),
    FOREIGN KEY(edge,ordinal) REFERENCES citation(edge,ordinal)) STRICT;`);
  const header=db.prepare(`INSERT INTO app_biography(person,biography,heading,siyar)
    SELECT p.id, ?, ?, ? FROM entity p WHERE p.id=? AND p.kind='PERSON'
    AND EXISTS(SELECT 1 FROM citation c JOIN fact f ON f.id=c.property
      WHERE c.ref=? AND f.predicate='NAME' AND f.role='full' AND (f.subject=p.id OR EXISTS(
        SELECT 1 FROM relation r WHERE r.kind='CHILD_OF' AND r.source=f.subject AND r.target=p.id)))`);
  const property=db.prepare(`INSERT INTO app_citation(property,ordinal,display)
    SELECT c.property,c.ordinal,? FROM citation c JOIN fact f ON f.id=c.property
    WHERE c.ref=? AND f.subject=? AND f.predicate=? AND f.role IS ?`);
  function direction(owner:'source'|'target',column:'display'|'reverse_display'){
    return db.prepare(`INSERT INTO app_citation(edge,ordinal,${column})
      SELECT c.edge,c.ordinal,? FROM citation c JOIN relation r ON r.id=c.edge
      WHERE c.ref=? AND r.${owner}=?
      ON CONFLICT(edge,ordinal) DO UPDATE SET ${column}=excluded.${column} WHERE ${column} IS NULL`);
  }
  const forward=direction('source','display');
  const reverse=direction('target','reverse_display');
  const revelation=db.prepare(`INSERT INTO app_citation(edge,ordinal,reverse_display)
    SELECT c.edge,c.ordinal,? FROM citation c JOIN relation r ON r.id=c.edge
    WHERE c.ref=? AND r.target=? AND r.kind='REVEALED_ABOUT' AND r.source=?`);
  function refOf(fact:PersonFact){
    if(!fact.id)throw Error('missing biography source');
    return keyOf('assertion',...fact.id.split('#'));
  }
  people.forEach((p,position)=>{
    const id=keyOf('PERSON',p.slug);
    const {entry,name,vowelled,nasab,fullName}=p;
    let accounts=0;
    function show(items:PersonFact[],predicate?:string,role:string|null=null){
      items.forEach((item,position)=>{
        const ref=refOf(item);
        accounts++;
        const reading:Partial<AppPerson['parents'][number]>={...item};
        delete reading.id;
        delete reading.slug;
        delete reading.inApp;
        const display=JSON.stringify({position,reading});
        const writes=predicate?property.run(display,ref,id,predicate,role).changes:
          'kind' in item&&item.kind==='REVEALED_ABOUT'?revelation.run(display,ref,id,keyOf('AYAH',String(item.value))).changes:
          forward.run(display,ref,id).changes||reverse.run(display,ref,id).changes;
        if(writes!==1)throw Error('unresolved display '+id+' '+ref+' '+predicate+' '+writes);
      });
    }
    show(p.otherNames??[],'NAME','full');
    show(p.nameVariants,'NAME','variant');
    show(p.kunya,'KUNYA');
    show(p.laqab,'LAQAB');
    show(p.titles,'LAQAB');
    show(p.appearance,'APPEARANCE');
    show(p.virtues,'VIRTUE');
    show(p.islamAge,'ISLAM_AGE');
    show(p.died.year,'DEATH_DATE','year');
    show(p.died.month,'DEATH_DATE','month');
    show(p.died.age,'DEATH_AGE');
    show(p.died.place,'DEATH_PLACE_WORDING');
    for(const links of [p.parents,p.children,p.siblings,p.spouses,p.cousins,p.companionOf,p.battles,p.absentFrom,p.ayat])show(links);
    if(!fullName)throw Error('missing full name '+id);
    const heading=refOf(fullName);
    const biography=JSON.stringify({position,entry,name,vowelled,nasab,fullName,count:people.length,accounts});
    const siyar=tarjamaOf(p,pages);
    if(header.run(biography,heading,siyar?JSON.stringify(siyar):null,id,heading).changes!==1)throw Error('missing heading '+id);
  });
}
