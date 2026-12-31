import { readSources } from '../../../mobile/src/lib/graph/db';
import { nodeGraphDb } from '../nodeGraphDb';
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { corpus } from '../assembly/corpus';
import { sqliteWriter } from '../writers/sqlite';
import { historyReader } from './historyReader';

it('returns the same evidence for both directions of kinship and keeps the name on its own subject',async()=>{
  const folders=loadModel('.');
  const unit=folders.flatMap(f=>f.units).find(file=>file.assertions.some(a=>a.predicate==='CHILD_OF'&&a.status==='PROPOSED')&&
    file.assertions.some(a=>a.predicate==='SEX'&&a.status==='PROPOSED')&&
    file.assertions.some(a=>a.predicate==='NAME'&&a.role==='full'&&a.status==='PROPOSED'))!;
  const {graph}=corpus(folders,[unit]);
  const edge=graph.relations.find(r=>r.kind==='CHILD_OF')!;
  const dir=mkdtempSync(join(tmpdir(),'graph-history-'));
  try{
    const {schema,projection,target,witnesses}=graph;
    await sqliteWriter.write(dir,{schema,projection,target,witnesses},'test',[
      {kind:'entities',records:graph.entities},{kind:'relations',records:graph.relations},{kind:'evidence',records:graph.evidence},
    ]);
    const db=new DatabaseSync(join(dir,'content.sqlite'));
    try{
      const reader=historyReader(db);
      expect(reader.person('missing')).toBeUndefined();
      const child=reader.person(JSON.parse(edge.source)[1])!;
      expect(child.id).toBe(edge.source);
      const forward=child.links.find(link=>link.id===edge.id)!;
      const reverse=reader.person(JSON.parse(edge.target)[1])!.links.find(link=>link.id===edge.id)!;
      expect(forward).toMatchObject({direction:'outgoing',other:edge.target,accounts:edge.evidence.map(ref=>({ref}))});
      expect(reverse).toMatchObject({direction:'incoming',other:edge.source,accounts:forward.accounts});
      const proof=reader.source(reverse.accounts[0].ref);
      const ids = graph.evidence.map(row => row.evidence.id);
      const sources = await readSources(nodeGraphDb(db), ids);
      expect(ids.map(id => sources.get(id))).toEqual(JSON.parse(JSON.stringify(graph.evidence)));
      const repeated = db.prepare(`SELECT source, data FROM passage GROUP BY source, data HAVING count(*) > 1`).get();
      expect(repeated).toBeUndefined();
      db.exec('SAVEPOINT missing');
      db.exec('DELETE FROM passage');
      await expect(readSources(nodeGraphDb(db), ids)).rejects.toThrow('Missing evidence passage');
      db.exec('ROLLBACK TO missing; RELEASE missing');
      expect(forward.accounts).toEqual(reverse.accounts);
      expect(proof).toMatchObject({evidence:{assertion:{status:forward.accounts[0].status}}});
      expect(proof).toMatchObject({evidence:{subject:{key:edge.source},object:{key:edge.target},assertion:{predicate:'CHILD_OF'}}});
      const named=graph.entities.find(e=>e.facts.some(f=>f.predicate==='NAME'&&f.role==='full'))!;
      const name=reader.properties(named.id).find(f=>f.predicate==='NAME'&&f.role==='full')!;
      expect(reader.source(name.ref)).toMatchObject({evidence:{subject:{key:named.id},assertion:{predicate:'NAME',role:'full'}}});
      const profile=graph.entities.map(e=>reader.biography(JSON.parse(e.id)[1])).find(p=>p)!;
      expect(profile).toBeDefined();
      const slug=JSON.parse(profile.id)[1];
      for(const [path,value] of [['subject.mention.role','REFERENT'],['assertion.status','DISPUTED']]){
        db.exec('SAVEPOINT mention');
        for(const reading of profile.readings){
          db.prepare("UPDATE evidence SET record=json_set(record,?,?) WHERE id=?").run('$.evidence.'+path,value,reading.ref);
        }
        expect(reader.biography(slug)).toBeUndefined();
        expect(reader.person(slug)?.id).toBe(profile.id);
        db.exec('ROLLBACK TO mention; RELEASE mention');
      }
      expect(()=>reader.source('missing')).toThrow(/missing source/);
    }finally{db.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});

it('shows one marriage and the same accounts from both spouses, preserving each original subject',async()=>{
  const folders=loadModel('.');
  const units=folders.flatMap(f=>f.units).filter(file=>file.assertions.some(a=>a.predicate==='MARRIED'));
  const {graph}=corpus(folders,units);
  const sources=new Map(graph.evidence.map(({evidence:e})=>[e.id,e.subject.key]));
  const marriage=graph.relations.find(e=>e.kind==='MARRIED'&&e.evidence.length>=3&&new Set(e.evidence.map(ref=>sources.get(ref))).size===2)!;
  const dir=mkdtempSync(join(tmpdir(),'marriage-'));
  try{
    const {schema,projection,target,witnesses}=graph;
    await sqliteWriter.write(dir,{schema,projection,target,witnesses},'test',[
      {kind:'entities',records:graph.entities},{kind:'relations',records:graph.relations},{kind:'evidence',records:graph.evidence},
    ]);
    const db=new DatabaseSync(join(dir,'content.sqlite'));
    try{
      const reader=historyReader(db);
      for(const id of [marriage.source,marriage.target]){
        const links=reader.links(id).filter(l=>l.id===marriage.id);
        expect(links.map(l=>l.accounts.map(a=>a.ref))).toEqual([marriage.evidence]);
        for(const {ref} of links[0].accounts)expect(reader.source(ref)).toMatchObject({evidence:{subject:{key:sources.get(ref)}}});
      }
    }finally{db.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});
