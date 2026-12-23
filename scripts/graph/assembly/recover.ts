import { readFileSync,mkdirSync,writeFileSync,renameSync,existsSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { resolvePassages, type PassageRow } from '../../../mobile/src/lib/graph/passages';
import { append } from './core';
import { writers } from '../writers';
import { assemble } from './integrated';
import { baseline,control,checkReplay,inventory } from './recovery';
import { decisions,recoverEvidence,readAnnotations } from '../extraction/historyRecovery';
import { auditRoutes,isnad,type RouteInput } from '../extraction/isnad';
import { canonical,digest,packageGraph } from './package';

function publish(dir:string,name:string,value:string) {
  const file=join(dir,randomUUID());
  writeFileSync(file,value);
  renameSync(file,join(dir,name));
}

export function checkTables(controlFile:string,historyFile:string) {
  if (!existsSync(controlFile)) throw new Error('missing control database');
  const db=new DatabaseSync(historyFile,{readOnly:true});
  try {
    db.prepare('ATTACH DATABASE ? AS prior').run(controlFile);
    if (db.prepare('PRAGMA integrity_check').get()?.integrity_check!=='ok' || db.prepare('PRAGMA foreign_key_check').get())
      throw new Error('invalid database');
    for (const table of ['entity','relation','fact','citation']) {
      if (db.prepare('SELECT * FROM prior.'+table+' EXCEPT SELECT * FROM main.'+table+' LIMIT 1').get())
        throw new Error('missing control row in '+table);
    }
    const passages = (schema:'main'|'prior') =>
      resolvePassages(db.prepare('SELECT * FROM '+schema+'.source_passage').all() as PassageRow[]);
    const resolve = passages('main');
    const normalized = db.prepare("SELECT 1 FROM prior.sqlite_schema WHERE type='view' AND name='source_record'").get();
    const resolvePrior = normalized ? passages('prior') : (record:unknown)=>record;
    const control = normalized ? 'prior.source_record' : 'prior.evidence';
    const current = db.prepare('SELECT record FROM main.source_record WHERE id=?');
    for (const { id, record } of db.prepare('SELECT id,record FROM '+control).iterate()) {
      const row = current.get(id);
      if (!row || canonical(resolve(JSON.parse(String(row.record)))) !== canonical(resolvePrior(JSON.parse(String(record)))))
        throw new Error('missing control row in evidence ' + id);
    }
  } finally {db.close();}
}

export function replayPath(args:string[]) {
  if (!args.length) return;
  const path=args.length===1 && args[0].startsWith('--replay=') ? args[0].slice(9) :
    args.length===2 && args[0]==='--replay' ? args[1] : '';
  if (!path.trim() || path.startsWith('--')) throw new Error('expected --replay=<decisions.json>');
  return path;
}

async function run() {
  const replay=replayPath(process.argv.slice(2));
  const pin=baseline();
  const {graph,folders,review,excluded,held}=await assemble();
  if (digest(canonical({...review,excluded,held}))!==control.reviewHash || digest(canonical(graph))!==pin.graphHash)
    throw new Error('live data differs from control');
  const annotations=readAnnotations();
  const annotationHash=digest(canonical(annotations));
  if(annotationHash!=='06e54e1999e4581648c0e7bd538888fdd415d5b89f33aafcd4ec2167e7e4572a') throw Error('unreviewed history readings');
  const added=await recoverEvidence(folders,annotations);
  const findings=annotations.map(row=>({work:row.work,unit:row.unit,complete:false,
    assertions:row.assertions.map(a=>{
      const id=JSON.stringify(['assertion',row.unit,a.id]);
      return {id,revision:added.get(id)!.hash};
    })}));
  const rows=decisions(review,graph,added);
  const routes=auditRoutes(graph);
  const input='data/graph/route-identifications.json';
  const inputs:RouteInput[]=existsSync(input)?JSON.parse(readFileSync(input,'utf8')):[];
  const chains=isnad(inputs);
  const history=append(graph,added);
  const audit=canonical({control,findings,annotationHash,rows,routes,routeInputHash:digest(canonical(inputs))});
  const root='.cache/graph/research/recovered';
  const reviewHash=digest(audit);
  const dir=join(root,reviewHash);
  const file=join(dir,'decisions.json');
  if (replay || existsSync(file)) {
    const raw=readFileSync(replay??file,'utf8');
    checkReplay(inventory(pin.review),JSON.parse(raw).rows);
    if (raw!==audit) throw new Error('changed decisions');
  }
  mkdirSync(dir,{recursive:true});
  publish(dir,'decisions.json',audit);
  const build=await packageGraph(join(dir,'history'),history,writers);
  const routeBuild=await packageGraph(join(dir,'isnad'),chains,writers);
  checkTables(join(pin.dir,control.build,'sqlite/content.sqlite'),join(dir,'history',build,'sqlite/content.sqlite'));
  const count=(items:string[])=>Object.fromEntries([...new Set(items)].sort().map(k=>[k,items.filter(i=>k===i).length]));
  const summary={reviewHash,build,routeBuild,entities:history.entities.length,relations:history.relations.length,
    assertions:history.evidence.length,rows:rows.length,distinctMappedTriples:new Set(rows.flatMap(r=>r.triple??[])).size,
    distinctCitations:new Set(rows.flatMap(r=>r.citations.map(({c})=>canonical([c.sourceSlug,c.passageAnchor,c.excerptArabic])))).size,
    dispositions:count(rows.map(r=>r.disposition)),additions:added.size,narrations:chains.relations.length,
    pairs:count(routes.flatMap(r=>r.pairs.map(p=>p.reason)))};
  publish(root,'current.json',canonical(summary));
  console.log(summary);
}
if (process.argv[1]?.endsWith('/recover.ts')) void run();
