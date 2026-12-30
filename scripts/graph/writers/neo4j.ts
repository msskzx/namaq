import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { canonical, type Graph, type Writer } from '../assembly/records';

const escapeCell = (value:string) => value.replaceAll('%','%25').replaceAll('\\','%5C').replaceAll('\n','%0A').replaceAll('\r','%0D');
const restoreCell = (value:string) => value.replaceAll('%0D','\r').replaceAll('%0A','\n').replaceAll('%5C','\\').replaceAll('%25','%');
const line = (values:string[]) => values.map(value=>'"'+escapeCell(value).replaceAll('"','""')+'"').join(',')+'\n';

function rows(dir:string, file:string, header:string[]) {
  const lines = readFileSync(join(dir,file+'.csv'),'utf8').split('\n');
  if (lines.shift() !== header.join(',') || lines.pop() !== '') throw new Error('invalid CSV '+file);
  return lines.map(raw=>{
    const fields = [...raw.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>restoreCell(m[1].replaceAll('""','"')));
    if (fields.length !== header.length || line(fields) !== raw+'\n') throw new Error('invalid row '+file);
    return Object.fromEntries(header.map((key,i)=>[key,fields[i]]));
  });
}

const columns = {
  entities:['id','kind','attestations','facts'],
  relations:['id','kind','source','target','evidence','qualifiers'],
  evidence:['id','record'],
};

function token(kind:string) {
  if (!/^[A-Z][A-Z0-9_]*$/.test(kind) && !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(kind)) throw new Error('unsafe graph token '+kind);
  return kind;
}

function imports(labels:Set<string>,types:Set<string>,build:string) {
  if (!/^[a-f0-9]{64}$/.test(build)) throw new Error('invalid build');
  return [
    `MATCH (n:Entity) WHERE n.graphBuild IS NULL OR n.graphBuild <> '${build}'
RETURN 1 / CASE WHEN count(n) = 0 THEN 1 ELSE 0 END AS compatible;`,
    'CREATE CONSTRAINT graph_id IF NOT EXISTS FOR (n:Entity) REQUIRE n.id IS UNIQUE;',
    ...[...types].sort().map(t=>'CREATE CONSTRAINT `edge_'+t+'` IF NOT EXISTS FOR ()-[r:`'+t+'`]-() REQUIRE r.id IS UNIQUE;'),
    `LOAD CSV WITH HEADERS FROM 'file:///relations.csv' AS row
OPTIONAL MATCH (a)-[r {id:row.id}]->(b)
WITH row,a,b,r WHERE r IS NOT NULL AND (type(r) <> row.kind OR a.id <> row.source OR b.id <> row.target)
RETURN 1 / CASE WHEN count(r) = 0 THEN 1 ELSE 0 END AS stableEndpoints;`,
    ...[...labels].sort().map(t=>`LOAD CSV WITH HEADERS FROM 'file:///entities.csv' AS row
WITH row WHERE row.kind = '${t}'
MERGE (n:Entity {id:row.id}) SET n:\`${t}\`, n.graphBuild='${build}', n.attestations=row.attestations, n.facts=row.facts;`),
    ...[...types].sort().map(t=>`LOAD CSV WITH HEADERS FROM 'file:///relations.csv' AS row
WITH row WHERE row.kind = '${t}'
MATCH (a:Entity {id:row.source}), (b:Entity {id:row.target})
MERGE (a)-[r:\`${t}\` {id:row.id}]->(b) SET r.graphBuild='${build}', r.evidence=row.evidence, r.qualifiers=row.qualifiers;`),
  ].join('\n').replace(/row\.(\w+)/g, term =>
    String.raw`replace(replace(replace(replace(${term},'%0D','\r'),'%0A','\n'),'%5C','\\'),'%25','%')`)+'\n';
}

export const neo4jWriter:Writer = {
  name:'neo4j',
  write(dir,header,build,stream) {
    const labels = new Set<string>();
    const types = new Set<string>();
    for (const [name,keys] of Object.entries(columns)) writeFileSync(join(dir,name+'.csv'),keys.join(',')+'\n');
    const {witnesses,...metadata} = header;
    if (witnesses) writeFileSync(join(dir,'witnesses.json'),canonical(witnesses));
    writeFileSync(join(dir,'header.json'),canonical({header:metadata,build}));
    for (const batch of stream) {
      const path = join(dir,batch.kind+'.csv');
      const append = (...values:string[])=>appendFileSync(path,line(values));
      if (batch.kind === 'entities') for (const e of batch.records) {
        labels.add(token(e.kind));
        append(e.id,e.kind,canonical(e.attestations),canonical(e.facts));
      }
      if (batch.kind === 'relations') for (const r of batch.records) {
        types.add(token(r.kind));
        append(r.id,r.kind,r.source,r.target,canonical(r.evidence),canonical(r.qualifiers));
      }
      if (batch.kind === 'evidence') for (const item of batch.records) append(canonical(item.evidence.id),canonical(item));
    }
    writeFileSync(join(dir,'import.cypher'),imports(labels,types,build));
  },
  read(dir,expectedBuild):Graph {
    const {header,build} = JSON.parse(readFileSync(join(dir,'header.json'),'utf8'));
    const file = join(dir,'witnesses.json');
    if (existsSync(file)) header.witnesses = JSON.parse(readFileSync(file,'utf8'));
    if (expectedBuild && build !== expectedBuild) throw new Error('build mismatch');
    return {
      ...header,
      entities:rows(dir,'entities',columns.entities).map(r=>({id:r.id,kind:r.kind,
        attestations:JSON.parse(r.attestations),facts:JSON.parse(r.facts)})),
      relations:rows(dir,'relations',columns.relations).map(r=>({id:r.id,kind:r.kind,source:r.source,target:r.target,
        evidence:JSON.parse(r.evidence),qualifiers:JSON.parse(r.qualifiers)})),
      evidence:rows(dir,'evidence',columns.evidence).map(r=>{
        const item = JSON.parse(r.record);
        if (JSON.parse(r.id) !== item.evidence.id) throw new Error('wrong evidence key');
        return item;
      }),
    };
  },
};
