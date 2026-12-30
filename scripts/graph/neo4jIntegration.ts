import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import assert from 'node:assert/strict';
import { canonical, openPackage, neo4jImage as image } from './assembly/package';
import { checkPilot } from './experiments/pilot';
import { neo4jWriter } from './writers/neo4j';

const docker = (args:string[],input='')=>execFileSync('docker',args,{input,encoding:'utf8',timeout:300000});
const literal = (value:string[][])=>JSON.stringify(value);

async function integration(fixture:string) {
  let root = '.cache/graph/research/'+fixture;
  if (fixture==='integrated') {
    const {reviewHash,build}=JSON.parse(readFileSync(join(root,'current.json'),'utf8'));
    if (!/^[a-f0-9]{64}$/.test(reviewHash)) throw new Error('invalid review ID');
    root=join(root,reviewHash);
    if (readFileSync(join(root,'current'),'utf8')!==build) throw new Error('wrong graph build');
  }
  const {build,graph} = openPackage(root,neo4jWriter,'research');
  const dir = join(root,build,'neo4j');
  if (fixture==='people') checkPilot(graph);
  const container = docker(['run','--rm','-d','--network','none','--hostname','localhost',
    '-e','NEO4J_AUTH=none','-e','NEO4J_server_memory_heap_initial__size=256m',
    '-e','NEO4J_server_memory_heap_max__size=512m',image]).trim();
  const exec = (...args:string[])=>['exec','-i',container,...args];
  try {
    for (let n=0;n<60;n++) {
      if (docker(['logs',container]).includes('Started.')) break;
      await sleep(1000);
    }
    for (const file of ['entities.csv','relations.csv']) {
      docker(exec('sh','-c','cat > /var/lib/neo4j/import/'+file),readFileSync(join(dir,file),'utf8'));
    }
    const load = readFileSync(join(dir,'import.cypher'),'utf8');
    const checks = [
      'MATCH (n) RETURN count(n)='+graph.entities.length+' AS ok;',
      'MATCH ()-[r]->() RETURN count(r)='+graph.relations.length+' AS ok;',
      ...grouped(graph.entities,e=>[e.id,e.kind,canonical(e.attestations),canonical(e.facts)],
        `MATCH (n:Entity {id:item[0]}) WHERE item[1] IN labels(n) AND n.graphBuild='${build}'
          AND n.attestations=item[2] AND n.facts=item[3]`),
      ...grouped(graph.relations,r=>[r.id,r.kind,r.source,r.target,canonical(r.evidence),canonical(r.qualifiers)],
        `MATCH (a)-[r {id:item[0]}]->(b) WHERE type(r)=item[1] AND r.graphBuild='${build}'
          AND a.id=item[2] AND b.id=item[3] AND r.evidence=item[4] AND r.qualifiers=item[5]`),
    ];
    for (let attempt=0;attempt<2;attempt++) {
      const result = docker(exec('cypher-shell','--format','plain'),load+checks.join('\n')+'\n');
      assert.equal(result.split('\n').filter(line=>line.trim().toLowerCase()==='true').length,checks.length,result);
    }
    const reject = (query:string) => assert.throws(() => docker(exec('cypher-shell','--format','plain'),query),/zero/i);
    reject(load.replaceAll(build,'0'.repeat(64)));
    if (graph.relations.length) reject('MATCH (a)-[r]->(b) CREATE (a)-[:OTHER {id:r.id}]->(b);\n'+load);
    console.log(fixture,'Neo4j imports and direct edge readback passed twice');
  } finally {docker(['stop','--timeout','10',container]);}
}
function grouped<T>(items:T[],fields:(item:T)=>string[],query:string) {
  const checks:string[] = [];
  for (let i=0;i<items.length;i+=100) {
    const group = items.slice(i,i+100).map(fields);
    checks.push('UNWIND '+literal(group)+' AS item '+query+' RETURN count(*)='+group.length+' AS ok;');
  }
  return checks;
}

async function run() {
  const [mode,...extra] = process.argv.slice(2);
  const fixtures = new Map([
    ['--pages',['pages']], ['--integrated',['integrated']], ['--corpus',['corpus']],
    ['--all',['people','books','history']],
  ]);
  const selected = mode === undefined ? ['people'] : fixtures.get(mode);
  if (!selected || extra.length) throw Error('Expected one of --pages, --integrated, --corpus or --all');
  for (const name of selected) await integration(name);
}
void run();
