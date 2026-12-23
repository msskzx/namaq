import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { sadiPassages } from '../../../src/lib/knowledge/domains/tafsir';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest } from '../assembly/records';
import { sqliteWriter } from '../writers/sqlite';
import { compareTafsir } from './tafsirComparison';

it('preserves both explanations when a verse ends one passage and begins another',async()=>{
  const witnesses=sadiPassages().map(payload=>({id:keyOf('canonical',payload.id),hash:digest(canonical(payload)),payload}));
  const dir=mkdtempSync(join(tmpdir(),'graph-tafsir-'));
  try{
    await sqliteWriter.write(dir,{schema:1,target:'research',projection:'books',witnesses},'test',[]);
    const db=new DatabaseSync(join(dir,'content.sqlite'),{readOnly:true});
    try{expect(compareTafsir(db).shared).toBeGreaterThan(0);}finally{db.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
},60000);
