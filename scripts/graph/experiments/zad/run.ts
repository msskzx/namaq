import { jsonWriter } from '../../writers/json';
import { readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { loadModel } from '../../../../src/lib/model/load';
import { unitLookup } from '../../../../src/lib/model/review';
import { UnitFileSchema } from '../../../../src/lib/model/types';
import { checkModel } from '../../../../src/lib/model/check';
import { eventSlugs, placeSlugs } from '../../../../src/lib/catalog/loadCatalog';
import { keyOf,resolveEvidence } from '../../../../src/lib/knowledge/evidence';
import { revision } from '../../../../src/lib/knowledge/closure';
import { peopleRecords } from '../../../../src/lib/knowledge/domains/people';
import { writers } from '../../writers';
import { canonical,digest,ordered,packageGraph } from '../../assembly/package';
import { currentPlan } from '../../discovery/plan';
import a from './zadA.json';
import b from './zadB.json';

const unit='zad-awlad-wa-azwaj';
const edition='zad-risalah-1417-arnaut';
const root='.cache/graph/research';
const pages=new Map([[109,'8e8117886ddc699b5604184380124be2047a64982d2d053fefa5c009e451fc2c'],
  [110,'1f9476923267f31d2e52bd594b91ab211a175f607d3bfad63d614d0ff2909ef0']]);
function source(page:number) {
  const body=readFileSync('data/history/sources/zad-al-maad-risalah/v1/'+page+'.md','utf8');
  assert.equal(digest(body),pages.get(page));
  return body.split('\n');
}

const wives=[
  ['aishah','عائشة'],['hafsah','حفصة'],['zaynabj','زينب'],['umms','أم سلمة'],['saf','صفية'],
  ['ummh','أم حبيبة'],['maym','ميمونة'],['sawdah','سودة'],['juw','جويرية'],
];
const fathers=[
  ['saf','حيي','huyayy-ibn-akhtab','siyar-v5-26-safiyyah-bint-huyayy#sp_sh2_heading'],
  ['maym','الحارث','al-harith-ibn-hazn-al-hilali','siyar-v5-27-maymunah#sp_my_heading'],
  ['zaynabj','جحش','jahsh-ibn-riyab','siyar-v5-21-zaynab-bint-jahsh#sp_zj_heading'],
];

export function compareReadings(readers:typeof a[]) {
  assert.equal(readers.length,2);
  for (const rows of readers) {
    for (const r of rows) {
      assert(r.quote.trim() && source(r.page)[r.line-1]?.includes(r.quote),'unanchored reading');
      assert(['CHILD_OF','MARRIED','SIBLING_OF'].includes(r.predicate));
    }
    for (const [,name] of wives) assert(rows.some(r=>r.page===110 && r.line===9 && r.predicate==='MARRIED' &&
      r.decision==='candidate' && ['النبي ﷺ','رسول الله ﷺ'].includes(r.subject) && r.object.startsWith(name) && r.quote.includes(name)));
    for (const [id,name] of fathers) assert(rows.some(r=>r.page===(id==='zaynabj'?110:109) &&
      r.line===({saf:1,maym:7,zaynabj:9} as Record<string,number>)[id] && r.predicate==='CHILD_OF' && r.decision==='candidate' &&
      r.subject.startsWith(wives.find(([k])=>k===id)![1]) && r.object.startsWith(name) && r.quote.includes(name)));
  }
}

export function overlap(first:string,second:string) {
  const [a,i,j]=JSON.parse(first);
  const [b,k,l]=JSON.parse(second);
  return a===b && Number(i)<Number(l) && Number(k)<Number(j);
}

type Pair = {kind:string; from:string; to:string};
type Prior = {id:string; statements:{quotes:{anchor:string}[]}[]};

export function comparePairs(relations:(Pair & {id:string; evidence:readonly string[]})[], records:{evidence:Prior}[]) {
  const sources=new Map(records.map(({evidence})=>[evidence.id,evidence]));
  return (edge:Pair,anchor:string)=>{
    const matches=relations.filter(r=>r.kind===edge.kind && ((r.from===edge.from && r.to===edge.to) ||
      (edge.kind==='MARRIED' && r.from===edge.to && r.to===edge.from)));
    assert(matches.length,'expected an existing pair');
    for (const match of matches) for (const ref of match.evidence) {
      const prior=sources.get(ref);
      assert(prior,'missing evidence '+ref);
      assert(!prior.statements.some(s=>s.quotes.some(q=>overlap(q.anchor,anchor))),'existing statement');
    }
    return matches.map(({id})=>({id}));
  };
}

export function readControl(base:string,reviewHash:string,build:string) {
  assert(['3a3dc5815e3f03e4690faa7453201451eaac70b958ccd9817699f02162dae035','4e518be35146f5332812f6e6486c93c7567b9cf4f2ccceb0a66672601a58e424','ba289f28d7c72724eb2408f05ce84bde80c8182f52f9ca55783a517567bd678b'].includes(build));
  assert.match(reviewHash,/^[a-f0-9]{64}$/);
  const path=join(base,reviewHash,'history',build);
  const {artifacts,build:recorded,counts:_counts,...identity}=JSON.parse(readFileSync(join(path,'manifest.json'),'utf8'));
  assert.equal(recorded,build);
  assert.equal(digest(canonical(identity)),build);
  const database=join(path,'sqlite/content.sqlite');
  assert.equal(digest(readFileSync(database)),artifacts.sqlite['content.sqlite']);
  const db=new DatabaseSync(database,{readOnly:true});
  try {assert.equal(db.prepare('SELECT build FROM metadata').get()?.build,build);} finally {db.close();}
  const graph=jsonWriter.read(join(path,'json'),build);
  assert.equal(digest(canonical(ordered(graph))),identity.graphHash);
  return comparePairs(graph.relations,graph.evidence);
}

export async function experiment() {
  compareReadings([a,b]);
  const folders=loadModel('.');
  const lookup=unitLookup(folders);
  const file=lookup(unit)!.file;
  const jobs=currentPlan().filter(j=>j.unit===unit && ['MARRIED','CHILD_OF','SIBLING_OF'].includes(j.predicate));
  assert.equal(jobs.length,3);
  const parent='sp_pilot_list';
  const statement='st_pilot_list';
  file.spans.push({id:parent,volume:1,page:'110',edition,layer:'MAIN',exact:source(110)[8]});
  file.statements.push({id:statement,role:'AUTHOR_REPORT',report:'r_z0',spans:[parent]});
  function identify(id:string,exact:string,agent:string,basis:string,place=parent) {
    file.mentions.push({id,exact,parent:place,occurrence:1,role:id==='pilot_prophet'?'SUBJECT':'REFERENT'});
    file.identifications.push({id:'i_'+id,mention:id,agent,status:'PROPOSED',
      basis:[{span:basis,role:basis.includes('#')?'RIJAL_ENTRY':'SAME_WORK_EXPLICIT'}]});
    return id;
  }
  const subject=identify('pilot_prophet','تُوُفِّيَ','prophet-muhammad','sp_z_azwaj');
  const references=wives.map(([key,name])=>{
    const agent=file.identifications.find(i=>i.mention==='m_z_w_'+key)!.agent!;
    const object=identify('pilot_'+key,name,agent,'sp_z_w_'+key+'_n');
    return {id:'pilot_w_'+key,subject,predicate:'MARRIED' as const,value:{object},restsOn:[statement],status:'PROPOSED' as const};
  });
  const family=fathers.map(([key,name,agent,basis])=>{
    const list=key==='zaynabj';
    const object=identify('father_'+key,name,agent,basis,list?parent:'sp_z_w_'+key);
    return {id:'pilot_f_'+key,subject:list?'pilot_'+key:'m_z_w_'+key,predicate:'CHILD_OF' as const,value:{object},
      restsOn:[list?statement:'st_z_w_'+key],status:'PROPOSED' as const};
  });
  const claims=[...references,...family];
  file.assertions.push(...claims);
  UnitFileSchema.parse(file);
  assert.deepEqual(checkModel(folders,'.',await eventSlugs(),await placeSlugs()),[]);
  const records=claims.map(({id,predicate})=>{
    const evidence=resolveEvidence({unit,assertion:id,predicate},lookup);
    return {evidence,hash:revision(evidence)};
  });
  const graph=peopleRecords(records);
  const base=join(root,'recovered');
  const {reviewHash,build}=JSON.parse(readFileSync(join(base,'current.json'),'utf8'));
  const matchesFor=readControl(base,reviewHash,build);
  const comparison=graph.relations.map(edge=>{
    const evidence=records.find(r=>r.evidence.id===edge.evidence[0])!.evidence;
    const quote=evidence.statements[0].quotes[0];
    assert.equal(quote.printing.slug,edition);
    const matches=matchesFor(edge,quote.anchor);
    return {edge:edge.id,from:edge.from,to:edge.to,predicate:edge.kind,quote:quote.raw,anchor:quote.anchor,matches};
  });
  assert.equal(new Set(comparison.map(e=>keyOf(e.from,e.predicate,e.to))).size,comparison.length);
  const out=join(root,'zad-family',build);
  const result=await packageGraph(out,{schema:1,projection:'zad-family',target:'research',...graph},writers);
  const report={control:build,result,unit,edition,pages:[...pages],complete:false,jobs,readings:[a,b].map(r=>digest(canonical(r))),comparison};
  writeFileSync(join(out,'comparison.json'),canonical(report));
  console.log(result,comparison.length,'additional proposed attestations');
}
if (process.argv[1]?.endsWith('/zad/run.ts')) void experiment();
