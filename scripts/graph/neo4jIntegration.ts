import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import assert from 'node:assert/strict';
import { canonical } from './package';
import { checkPilot } from './pilot';
import { neo4jWriter } from './writers/neo4j';

const image = 'neo4j@sha256:5a015e53de1895e7eee1574ae0325cf8c4b89587222778108c594bdd45a474b5';
const docker = (args:string[],input='')=>execFileSync('docker',args,{input,encoding:'utf8',timeout:120000});
const literal = (value:string)=>JSON.stringify(value);

async function integration() {
  const root = '.cache/graph/research/people';
  const build = readFileSync(join(root,'current'),'utf8');
  const dir = join(root,build,'neo4j');
  const graph = neo4jWriter.read(dir);
  checkPilot(graph);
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
      ...graph.entities.map(e=>`MATCH (n:PERSON {id:${literal(e.id)}}) WHERE n.graphBuild='${build}' AND n.attestations=${literal(canonical(e.attestations))}
        AND n.facts=${literal(canonical(e.facts))} RETURN count(n)=1 AS ok;`),
      ...graph.relations.map(r=>`MATCH (a)-[r:MARRIED {id:${literal(r.id)}}]->(b)
        WHERE r.graphBuild='${build}' AND a.id=${literal(r.from)} AND b.id=${literal(r.to)} AND r.evidence=${literal(canonical(r.evidence))}
        AND r.qualifiers=${literal(canonical(r.qualifiers))} RETURN count(r)=1 AS ok;`),
    ];
    const result = docker(exec('cypher-shell','--format','plain'),load+load+checks.join('\n')+'\n');
    assert.equal(result.split('\n').filter(line=>line.trim().toLowerCase()==='true').length,checks.length,result);
    const reject = (query:string) => assert.throws(() => docker(exec('cypher-shell','--format','plain'),query),/zero/i);
    reject(load.replaceAll(build,'0'.repeat(64)));
    reject('MATCH (a)-[r:MARRIED]->(b) CREATE (a)-[:OTHER {id:r.id}]->(b);\n'+load);
    console.log('Neo4j imports and direct edge readback passed twice');
  } finally {docker(['stop','--timeout','10',container]);}
}
void integration();
