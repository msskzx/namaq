import { readFileSync,mkdirSync,writeFileSync,renameSync,existsSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { validated } from '../../src/lib/knowledge/snapshot';
import { historyRecords } from '../../src/lib/knowledge/domains/history';
import { peopleRecords } from '../../src/lib/knowledge/domains/people';
import { writers } from './export';
import { combine } from './integrated';
import { corpus } from './corpus';
import { library } from './library';
import { reconciliation } from './reconcile';
import { baseline,control,checkReplay,inventory } from './recovery';
import { decisions,recoverEvidence } from './historyRecovery';
import { auditRoutes,isnad,type RouteInput } from './isnad';
import { canonical,digest,packageGraph,type Graph } from './package';

function publish(dir:string,name:string,value:string) {
  const file=join(dir,randomUUID());
  writeFileSync(file,value);
  renameSync(file,join(dir,name));
}

export function append(graph:Graph,added:Awaited<ReturnType<typeof recoverEvidence>>) {
  const records=[...added.values()];
  const people=peopleRecords(records.filter(r=>r.evidence.assertion.predicate==='CHILD_OF'));
  const attendance=historyRecords(records.filter(r=>r.evidence.assertion.predicate==='PARTICIPATED_IN'));
  const delta=combine({schema:1,projection:'people',target:'research',...people},
    {schema:1,projection:'attendance',target:'research',...attendance});
  if (delta.relations.length!==added.size) throw new Error('unsupported addition');
  return combine(graph,delta);
}

export function checkTables(controlFile:string,historyFile:string) {
  if (!existsSync(controlFile)) throw new Error('missing control database');
  const db=new DatabaseSync(historyFile,{readOnly:true});
  try {
    db.prepare('ATTACH DATABASE ? AS prior').run(controlFile);
    if (db.prepare('PRAGMA integrity_check').get()?.integrity_check!=='ok' || db.prepare('PRAGMA foreign_key_check').get())
      throw new Error('invalid database');
    for (const table of ['entity','relation','fact','citation','evidence']) {
      if (db.prepare('SELECT * FROM prior.'+table+' EXCEPT SELECT * FROM main.'+table+' LIMIT 1').get())
        throw new Error('missing control row in '+table);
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
  const {graph:prior,excluded,folders}=await validated(folders=>({...corpus(folders,folders.flatMap(f=>f.units)),folders}));
  const {graph:books,held}=library();
  const graph=combine(prior,books);
  const review=await reconciliation(graph,folders);
  if (digest(canonical({...review,excluded,held}))!==control.reviewHash || digest(canonical(graph))!==pin.graphHash)
    throw new Error('live data differs from control');
  const added=await recoverEvidence(folders,review);
  const rows=decisions(review,graph,added);
  const routes=auditRoutes(graph);
  const input='data/graph/route-identifications.json';
  const inputs:RouteInput[]=existsSync(input)?JSON.parse(readFileSync(input,'utf8')):[];
  const chains=isnad(inputs);
  const history=append(graph,added);
  const audit=canonical({control,rows,routes,routeInputHash:digest(canonical(inputs))});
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
