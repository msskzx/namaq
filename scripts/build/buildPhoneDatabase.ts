import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { SahihText } from '../../shared/sahih';
import type { AppPerson } from '../../shared/tarajim';
import { ayahIndex } from '../../src/lib/knowledge/domains/quran';
import { lexicon } from '../../src/lib/knowledge/domains/lexicon';
import { registeredInputs } from '../../src/lib/knowledge/domains/registered';
import { validated } from '../../src/lib/knowledge/snapshot';
import { selectedViews } from '../../src/lib/model/views';
import { peopleFixture,checkPilot } from '../graph/pilot';
import { historyPilot } from '../graph/historyAudit';
import { canonical,digest,ordered,packageGraph,type Graph,type Writer } from '../graph/package';
import { sqliteWriter } from '../graph/writers/sqlite';
import { readManifest } from './manifest';
import { BUILDERS,phonePrerequisites } from './builders';

export async function buildPhoneDatabase(root:string) {
  const manifest = readManifest();
  const read = registeredInputs();
  const assets = new Map<string,string>();
  const inputs:Record<string,string> = {};
  for (const builder of phonePrerequisites) {
    if (!BUILDERS[builder] || !manifest[builder]) throw new Error('missing builder '+builder);
    for (const path of Object.keys(manifest[builder].outputs)) {
      const {hash,text} = read(builder,path);
      inputs[path] = hash;
      if (path.endsWith('.json') && !path.includes('/mushaf/') && !path.startsWith('data/hadith/sahih/')
        && path!=='shared/data/tarajim/people.json') assets.set(path,text);
    }
  }
  const {graph:history} = await historyPilot();
  const {pilot,views} = await validated((folders,db)=>{
    const pilot = peopleFixture(folders);
    checkPilot(pilot);
    const selected = [...pilot.evidence,...history.evidence].map(r=>r.evidence).filter(e=>e.object);
    return {pilot,views:selectedViews(db,selected)};
  });
  if (digest(canonical(ordered(pilot)))!==JSON.parse(assets.get('data/graph/people.json')!).graphHash) throw new Error('stale pilot');
  const entities = new Map(pilot.entities.map(e=>[e.id,e]));
  for (const e of history.entities) {
    const prior = entities.get(e.id);
    if (prior) prior.attestations = [...prior.attestations,...e.attestations];
    else entities.set(e.id,e);
  }
  const graph:Graph = {...pilot,projection:'phone-v2-'+digest(canonical(inputs)),entities:[...entities.values()],
    relations:[...pilot.relations,...history.relations],evidence:[...pilot.evidence,...history.evidence]};
  const writer:Writer = {...sqliteWriter,name:'phone',async write(dir,header,build,stream) {
    await sqliteWriter.write(dir,header,build,stream);
    const db = new DatabaseSync(join(dir,'content.sqlite'));
    try {
      db.exec('PRAGMA foreign_keys=ON; PRAGMA user_version=1; BEGIN IMMEDIATE');
      function table(name:string,rows:Iterable<readonly [string,unknown]>) {
        db.exec('CREATE TABLE '+name+' (id TEXT PRIMARY KEY,record TEXT NOT NULL CHECK(json_valid(record))) STRICT');
        const insert = db.prepare('INSERT INTO '+name+' VALUES (?,?)');
        let n = 0;
        for (const [id,row] of rows) {insert.run(id,canonical(row));n++;}
        if (!n || db.prepare('SELECT count(*) n FROM '+name).get()?.n!==n) throw new Error('incomplete '+name);
      }
      table('asset',[...assets].map(([id,json])=>[id,JSON.parse(json)] as const));
      table('inputs',Object.entries(inputs));
      const people:AppPerson[] = JSON.parse(read('model:app-people','shared/data/tarajim/people.json').text);
      table('tarajim',people.map((p,i)=>[p.slug,{ordinal:i,person:p}] as const));
      table('ayah',ayahIndex());
      table('lexicon',(['maqayis','mukhtar'] as const).flatMap(book=>lexicon(book).entries.flatMap(e=>e.id ? [[e.id,e] as const] : [])));
      const openings:[string,string[]][] = [];
      table('hadith',(['bukhari','muslim'] as const).flatMap(book=>{
        const data:SahihText = JSON.parse(read('hadith:sahihayn','data/hadith/sahih/'+book+'.json').text);
        if (!data.kitabs.length) throw new Error('missing '+book);
        for (const k of data.kitabs) openings.push([book+':'+k.n,k.said]);
        return data.kitabs.flatMap(k=>k.hadith.map(h=>[book+':'+h.n,{book,kitab:k.n,hadith:h}] as const));
      }));
      table('kitab',openings);
      for (const [name,rows] of Object.entries(views)) table(name,rows.map(row=>[canonical(row),row] as const));
      db.exec('COMMIT');
    } finally {db.close();}
  }};
  const build = await packageGraph(root,graph,[writer]);
  return join(root,build,'phone/content.sqlite');
}

if (process.argv[1]?.endsWith('/buildPhoneDatabase.ts')) void buildPhoneDatabase('.cache/graph/research/phone').then(path=>console.log(path));
