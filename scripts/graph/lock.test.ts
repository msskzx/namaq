import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect,it } from 'vitest';
import { content,differences } from './lock';

it('compares logical rows across different layouts and detects changed text even with the same row count',()=>{
  const dir = mkdtempSync(join(tmpdir(),'graph-lock-'));
  try {
    function create(name:string,rows:string) {
      const path = join(dir,name);
      const db = new DatabaseSync(path);
      try { db.exec('CREATE TABLE source(id INTEGER, body TEXT); INSERT INTO source VALUES '+rows); }
      finally { db.close(); }
      return content(path);
    }
    const original = create('original',"(2,'b'),(1,'a')");
    expect(create('reordered',"(1,'a'),(2,'b')")).toEqual(original);
    expect(differences(original,create('changed',"(1,'a'),(2,'c')"))).toEqual(['tables.source']);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

it('reports deleted inputs and changed reading revisions by name',()=>{
  const a = {works:{first:'v1',second:'v1'}};
  expect(differences(a,{works:{first:'v2'}})).toEqual(['works.first','works.second']);
});
