import type { DatabaseSync } from 'node:sqlite';
import { plainText } from '../../../shared/sahih';
import { canonical,type Header } from '../assembly/records';
import type { Witness } from '../assembly/books';

export const sahihSchema=`
CREATE TABLE kitab(book TEXT NOT NULL, n INTEGER NOT NULL, record TEXT NOT NULL CHECK(json_valid(record)), PRIMARY KEY(book,n)) STRICT;
CREATE TABLE report_number(book TEXT NOT NULL, n INTEGER NOT NULL, ref TEXT NOT NULL REFERENCES evidence, PRIMARY KEY(book,n)) STRICT;
CREATE TABLE route_search(book TEXT NOT NULL, kitab INTEGER NOT NULL, position INTEGER NOT NULL, route INTEGER NOT NULL,
 n INTEGER NOT NULL, bab INTEGER NOT NULL, search TEXT NOT NULL, PRIMARY KEY(book,kitab,position,route)) STRICT;
`;

export function writeKitabs(db:DatabaseSync,chapters:Header['chapters']){
  const put=db.prepare('INSERT INTO kitab VALUES (?,?,?)');
  for(const chapter of chapters??[])put.run(chapter.book,chapter.kitab.n,canonical(chapter));
}

export function readKitabs(db:DatabaseSync):NonNullable<Header['chapters']>{
  return db.prepare('SELECT * FROM kitab ORDER BY book,n').all().map(({book,n,record})=>{
    const row=JSON.parse(String(record));
    if(row.book!==book||row.kitab.n!==n)throw Error('wrong kitab');
    return row;
  });
}

export function reportIndexes(db:DatabaseSync,chapters:Header['chapters'],witnesses:Witness[],write:boolean){
  const number=db.prepare(write?'INSERT INTO report_number VALUES (?,?,?)':'SELECT ref FROM report_number WHERE book=? AND n=?');
  const route=db.prepare(write?'INSERT INTO route_search VALUES (?,?,?,?,?,?,?)':
    'SELECT n,bab,search FROM route_search WHERE book=? AND kitab=? AND position=? AND route=?');
  const reports=new Map(witnesses.flatMap(w=>'hadith' in w.payload?[[w.payload.id,w] as const]:[]));
  let numbers=0,routes=0;
  for(const {book,kitab,numbers:groups} of chapters??[])groups.forEach((group,position)=>{
    const report=reports.get(JSON.stringify(['HADITH',book,String(group[0])]));
    if(!report||!('hadith' in report.payload))throw Error('missing numbered report');
    const {hadith}=report.payload;
    for(const n of group){
      if(write)number.run(book,n,report.id);
      else if(number.get(book,n)?.ref!==report.id)throw Error('wrong report number');
      numbers++;
    }
    hadith.routes.forEach(({text},i)=>{
      const search=plainText(text);
      if(write)route.run(book,kitab.n,position,i,hadith.n,hadith.bab,search);
      else{
        const row=route.get(book,kitab.n,position,i);
        if(row?.n!==hadith.n||row.bab!==hadith.bab||row.search!==search)throw Error('wrong route search');
      }
      routes++;
    });
  });
  if(!write&&(db.prepare('SELECT count(*) AS n FROM report_number').get()?.n!==numbers||
    db.prepare('SELECT count(*) AS n FROM route_search').get()?.n!==routes))throw Error('extra Sahih records');
}
