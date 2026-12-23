import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { lexicon } from '../../../src/lib/knowledge/domains/lexicon';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest } from '../assembly/records';
import { sqliteWriter } from '../writers/sqlite';
import { compareDictionaries } from './dictionaryComparison';
import { dictionaryReader } from './dictionaryReader';

it('preserves printed entries, aliases, pointers and search order after reopening the dictionaries',async()=>{
  const entries=[...lexicon('maqayis').entries,...lexicon('mukhtar').entries];
  const witnesses=entries.map(payload=>({id:keyOf('canonical',payload.id),hash:digest(canonical(payload)),payload}));
  const dir=mkdtempSync(join(tmpdir(),'graph-dictionary-'));
  try{
    await sqliteWriter.write(dir,{schema:1,target:'research',projection:'books',witnesses},'test',[]);
    const db=new DatabaseSync(join(dir,'content.sqlite'));
    try{
      compareDictionaries(db);
      const mukhtar=dictionaryReader(db,'mukhtar');
      const alias=mukhtar.lookup('امت')!;
      expect(alias.raw).toContain('الْأَمْتُ');
      expect(mukhtar.search('امت',entries.length)).toContain(alias.ordinal);
      const maqayis=dictionaryReader(db,'maqayis');
      expect(maqayis.exact('تلب').length).toBeGreaterThan(1);
      expect(maqayis.lookup('تلب')).toBeUndefined();
      db.exec("DELETE FROM dictionary_root WHERE book='mukhtar' AND root='امت'");
    }finally{db.close();}
    expect(()=>sqliteWriter.read(dir,'test')).toThrow(/dictionary root/);
  }finally{rmSync(dir,{recursive:true,force:true});}
},60000);
