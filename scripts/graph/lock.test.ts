import { DatabaseSync } from 'node:sqlite';
import { mkdirSync,mkdtempSync,rmSync,writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect,it } from 'vitest';
import { content,differences,revisions } from './lock';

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

it('preserves reader order without pinning SQLite row numbers',()=>{
  const dir = mkdtempSync(join(tmpdir(),'reader-order-'));
  try {
    const tables = ['history_event','history_mention','history_quiz'];
    function build(name:string,rows:string) {
      const path = join(dir,name);
      const db = new DatabaseSync(path);
      try {
        for (const table of tables)
          db.exec('CREATE TABLE '+table+'(body TEXT); INSERT INTO '+table+'(rowid,body) VALUES '+rows);
      } finally { db.close(); }
      return content(path);
    }
    const original = build('original',"(1,'a'),(2,'b')");
    expect(build('gaps',"(4,'a'),(7,'b')")).toEqual(original);
    expect(differences(original,build('reversed',"(1,'b'),(2,'a')"))).toEqual(tables.map(t=>'tables.'+t));
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

it('keeps the same lock after a clean checkout drops empty input directories',()=>{
  const dir=mkdtempSync('lock-inputs-');
  try {
    const original=revisions(dir);
    mkdirSync(join(dir,'old'));
    expect(revisions(dir)).toEqual(original);
    writeFileSync(join(dir,'old','reading.json'),'{}');
    expect(revisions(dir)).toHaveProperty('old');
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
