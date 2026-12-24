import { existsSync,linkSync,mkdirSync,mkdtempSync,readFileSync,renameSync,rmSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function recoverPhone(root:string,lock:string) {
  const journal = join(root,'publishing');
  if (!existsSync(journal)) return;
  const previous = join(journal,'previous');
  const target = join(root,'namaq.db');
  if (!existsSync(lock)||readFileSync(lock,'utf8')!==readFileSync(join(journal,'next'),'utf8')) {
    if (existsSync(previous)) {
      const backup = join(journal,'restore');
      rmSync(backup,{force:true});
      linkSync(previous,backup);
      renameSync(backup,target);
    } else rmSync(target,{force:true});
  }
  rmSync(journal,{recursive:true});
}

export async function publishPhone(root:string,buildAndCheck:(dir:string)=>Promise<void>,
  finish?:(file:string)=>string|undefined,lock='data/graph.lock.json') {
  mkdirSync(root,{recursive:true});
  recoverPhone(root,lock);
  const dir = mkdtempSync(join(root,'build-'));
  const target = join(root,'namaq.db');
  const file = join(dir,'content.sqlite');
  const journal = join(root,'publishing');
  try {
    await buildAndCheck(dir);
    const next = finish?.(file);
    if (!next) {
      renameSync(file,target);
      return;
    }
    const stage = join(dir,'stage');
    mkdirSync(stage);
    if (existsSync(target)) linkSync(target,join(stage,'previous'));
    writeFileSync(join(stage,'next'),next);
    writeFileSync(join(dir,'lock'),next);
    renameSync(stage,journal);
    try {
      renameSync(file,target);
      renameSync(join(dir,'lock'),lock);
    } finally { recoverPhone(root,lock); }
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
}
