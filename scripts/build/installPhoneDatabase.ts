import { randomUUID } from 'node:crypto';
import { copyFileSync,existsSync,mkdirSync,readFileSync,renameSync,rmSync,statfsSync,statSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { digest } from '../graph/assembly/records';

type Pointer = {active:string;previous?:string;pending?:boolean};
type Candidate = {path:string;hash:string};
const file = (root:string,hash:string)=>{
  if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error('bad checksum');
  return {path:join(root,hash+'.sqlite'),hash};
};

function validate(candidate:Candidate) {
  const {path,hash} = candidate;
  if (digest(readFileSync(path))!==hash) throw new Error('checksum mismatch');
  const db = new DatabaseSync(path,{readOnly:true});
  try {
    if (db.prepare('PRAGMA user_version').get()?.user_version!==1 ||
        db.prepare('PRAGMA integrity_check').get()?.integrity_check!=='ok' ||
        db.prepare('PRAGMA foreign_key_check').all().length) throw new Error('invalid content database');
    const rows = db.prepare('SELECT header,build FROM metadata').all();
    if (rows.length!==1 || !rows[0].build) throw new Error('missing build');
    const header = JSON.parse(String(rows[0].header));
    if (header.target!=='research' || header.schema!==1 || !header.projection.startsWith('phone-v2-')) throw new Error('wrong target');
    for (const table of ['tarajim','ayah','hadith','lexicon','entity','relation','evidence','inputs','asset','roster','ties','pairs'])
      if (!db.prepare('SELECT 1 FROM '+table+' LIMIT 1').get()) throw new Error('missing '+table);
  } finally {db.close();}
  return candidate;
}

function select(root:string,pointer:Pointer,name='active') {
  const path = join(root,randomUUID());
  writeFileSync(path,JSON.stringify(pointer),{flush:true});
  renameSync(path,join(root,name));
}

export function recover(root:string):Candidate {
  try {
    const pointer:Pointer = JSON.parse(readFileSync(join(root,'active'),'utf8'));
    if (pointer.pending && pointer.previous) throw new Error('unconfirmed switch');
    const current = validate(file(root,pointer.active));
    if (pointer.pending) select(root,{active:current.hash});
    return current;
  } catch (err) {
    const backup = join(root,'previous');
    if (!existsSync(backup)) throw err;
    const pointer:Pointer = JSON.parse(readFileSync(backup,'utf8'));
    const previous = validate(file(root,pointer.active));
    select(root,{active:previous.hash});
    return previous;
  }
}

export function install(root:string,candidate:Candidate,options:{available?:number;hook?:(phase:'staged'|'switched')=>void}={}) {
  mkdirSync(root,{recursive:true});
  const previous = (existsSync(join(root,'active')) || existsSync(join(root,'previous'))) ? recover(root).hash : undefined;
  const next = file(root,candidate.hash);
  if (previous===next.hash) {validate(candidate);return next;}
  const stats = statfsSync(root);
  if ((options.available??stats.bavail*stats.bsize)<statSync(candidate.path).size) throw new Error('insufficient space');
  const stage = join(root,randomUUID()+'.partial');
  try {
    copyFileSync(candidate.path,stage);
    validate({path:stage,hash:next.hash});
    renameSync(stage,next.path);
    options.hook?.('staged');
    if (previous) select(root,{active:previous},'previous');
    select(root,{active:next.hash,previous,pending:true});
    options.hook?.('switched');
    validate(next);
    select(root,{active:next.hash,previous});
    return next;
  } catch (err) {
    if (previous) recover(root);
    throw err;
  } finally {rmSync(stage,{force:true});}
}
