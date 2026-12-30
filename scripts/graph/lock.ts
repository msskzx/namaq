import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { staleReadings } from './discovery/request';
import { importsFrom } from '../ci/testScope.mjs';
import { filesIn } from '../build/manifest';
import { fingerprints } from '../glossary/generate';
import { missingInputs,readLock } from '../inputs/pinned';
import { loadRegistry } from '../../src/lib/glossary/registry';
import { canonical,digest } from './assembly/records';

export const lockPath = 'data/graph.lock.json';
export const phonePath = '.cache/graph/phone/namaq.db';

export const phonePins = [
  'kfgqpc-hafs-data-v18','quran-qcf4-1.1.0','quran-tajweed-marks','quran-tajweed-rules','quran-tajweed-text','quranpedia-qiraat','quranpedia-tafsir-book-3',
  ...['bazzi','doori','qaloon','qumbul','shouba','soosi','warsh'].map(id=>'quran-api-ara-quran'+id),
  ...[1198,12836,13170,1435,1681,1699,1726,1727,21710,21795,23193,25794,3259,42,4268,7861,829,9771].map(id=>'turath-'+id),
].sort();

function inputsIn(dir:string) {
  return filesIn(dir).filter(file=>!file.includes('.test.')&&!file.endsWith('.md') || file.startsWith('data/history/sources/'))
    .filter(file=>!file.endsWith('/.DS_Store')).map(file=>[file,digest(readFileSync(file))]);
}

function tree(dir:string) {
  return digest(canonical(inputsIn(dir)));
}

export function revisions(dir:string) {
  return Object.fromEntries(readdirSync(dir,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort()
    .flatMap(key=>{
      const files=inputsIn(dir+'/'+key);
      return files.length ? [[key,digest(canonical(files))]] : [];
    }));
}

export function inputs() {
  const pins = readLock();
  const {entries,values} = loadRegistry();
  const dependencies = importsFrom(process.cwd(),['scripts/app/buildPhone.ts','scripts/app/verifyPhone.ts']) as Set<string>;
  const dependenciesHash = digest(canonical([...dependencies].sort().map(file=>[file,digest(readFileSync(file))])));
  return {
    dependenciesHash,
    pins:Object.fromEntries(phonePins.map(id=>[id,pins[id]?.sha256??null])),
    glossary:fingerprints(entries,values),
    witnesses:revisions('data/history/sources'),
    works:revisions('data/works'),
    graph:revisions('data/graph'),
    data: Object.fromEntries(['data/catalog','data/entities','data/hadith','data/quran','shared/data'].map(dir=>[dir,tree(dir)])),
    tools: Object.fromEntries(['scripts/graph/assembly','scripts/graph/discovery','scripts/graph/extraction','scripts/graph/resolution','scripts/graph/writers','scripts/app','src/lib/model','src/lib/knowledge'].map(dir=>[dir,tree(dir)])),
  };
}

export function content(path:string) {
  const db = new DatabaseSync(path,{readOnly:true});
  try {
    const schema = db.prepare("SELECT type,name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all();
    const tables = schema.filter(row=>row.type==='table').map(({name})=>{
      const table = '"'+String(name).replaceAll('"','""')+'"';
      const columns = db.prepare('SELECT * FROM '+table+' LIMIT 0').columns();
      const order = ['history_event','history_mention','history_quiz'].includes(String(name))?'rowid':columns.map((_,i)=>i+1).join(',');
      const hash = createHash('sha256');
      for (const row of db.prepare('SELECT * FROM '+table+' ORDER BY '+order).iterate()) hash.update(JSON.stringify(row)+'\n');
      return [name,hash.digest('hex')];
    });
    return {schema:digest(canonical(schema)),tables:Object.fromEntries(tables)};
  } finally { db.close(); }
}

export function differences(before:unknown,after:unknown,path=''):string[] {
  if (before===after) return [];
  if (!before || !after || typeof before!=='object' || typeof after!=='object') return [path||'lock'];
  const a = before as Record<string,unknown>, b = after as Record<string,unknown>;
  return [...new Set([...Object.keys(a),...Object.keys(b)])].sort().flatMap(key=>
    differences(a[key],b[key],path?path+'.'+key:key));
}

export function baseline() {
  if (!existsSync(lockPath)) return undefined;
  const lock = JSON.parse(readFileSync(lockPath,'utf8'));
  if (lock?.version!==1||!lock.inputs||!lock.phone?.content||lock.phone.policy!=='preview'||
      ![lock.graph,lock.phone.selection].every(value=>typeof value==='string'&&/^[0-9a-f]{64}$/.test(value))) throw Error('Incompatible graph lock');
  return lock;
}

export function status() {
  let lock;
  let error:string|undefined;
  try { lock = baseline(); }
  catch (cause) { error = String(cause); }
  const changed = differences(lock?.inputs,inputs(),'inputs');
  const missing = missingInputs(phonePins);
  const installed = existsSync(phonePath);
  const drift:string[] = [];
  if (installed) {
    try {
      const db = new DatabaseSync(phonePath,{readOnly:true});
      try {
        if (db.prepare('SELECT build FROM metadata').get()?.build!==lock?.phone?.selection) drift.push('phone.selection');
      } finally { db.close(); }
      drift.push(...differences(lock?.phone?.content,content(phonePath),'phone.content'));
    } catch (error) {
      drift.push('Cannot verify phone database: '+String(error));
    }
  }
  let readings:ReturnType<typeof staleReadings> = [];
  let readingError:string|undefined;
  try { readings = staleReadings(); }
  catch (cause) { readingError = String(cause); }
  const verified = !readingError && !readings.length && !!lock && installed && !changed.length && !missing.length && !drift.length;
  const affected = changed.filter(key=>/^inputs\.(works|witnesses|glossary|graph|tools\.scripts\/graph\/(discovery|extraction))/.test(key));
  const actions = [];
  if (error || !lock) actions.push('Restore data/graph.lock.json from Git or create a verified baseline with --update-lock');
  if (missing.length) actions.push('Run npm run graph:ingest to restore missing or damaged pins');
  if (affected.length || readings.length || readingError) actions.push('Run npm run graph:extract -- --plan to check new and stale readings before rebuilding');
  if (changed.length && lock) actions.push('Review changed inputs and rebuild the complete graph before updating the lock');
  if (!installed || drift.length) actions.push('Rebuild with npm run graph:build -- --target=phone --offline --frozen-lock');
  return {verified,baseline:error?'incompatible':lock?'present':'missing',error,installed,missing,changed,drift,
    readingInputs:affected,readings,readingError,outputs:verified?[]:changed.length?['graph','preview',phonePath]:[phonePath],actions};
}

export function beginBuild(mode:'update'|'frozen'|'local') {
  const missing = missingInputs(phonePins);
  if (missing.length) throw Error('Run graph:ingest for missing or corrupt inputs: '+missing.join(', '));
  const before = inputs();
  const lock = baseline();
  function check(a:unknown,b:unknown) {
    const changes = differences(a,b);
    if (changes.length) throw Error('Graph lock mismatch: '+changes.join(', '));
  }
  if (mode==='frozen') check(lock?.inputs,before);
  return (file:string,graph:string,selection:string)=>{
    const next = {version:1,inputs:before,graph,phone:{policy:'preview',selection,content:content(file)}};
    check(before,inputs());
    check([],missingInputs(phonePins));
    check(lock,baseline());
    if (mode==='frozen') check(lock,next);
    if (mode==='update' && differences(lock,next).length) return JSON.stringify(next,null,2)+'\n';
  };
}
